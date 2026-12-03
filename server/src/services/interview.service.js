import { Interview } from '../models/Interview.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { loadOwnedApplication, pushStatus } from './application.service.js';
import { notify, logActivity } from './notification.service.js';
import * as calendar from './calendar.service.js';

const fmt = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

const eventDetails = ({ interview, jobTitle, candidate }) => ({
  title: `Interview: ${candidate.name} for ${jobTitle} (Round ${interview.round})`,
  description: `HireSphere interview. ${interview.interviewType === 'online' && interview.meetingLink ? `Join: ${interview.meetingLink}` : ''}`.trim(),
  location: interview.meetingLink || interview.location || interview.interviewType,
  start: interview.scheduledAt, end: interview.endAt,
  attendees: [candidate.email],
});

// calendar problems never block scheduling: they come back as a warning
async function syncCreate({ user, interview, jobTitle }) {
  try {
    const candidate = await User.findById(interview.candidateId).select('name email');
    const event = await calendar.createEvent(user._id, eventDetails({ interview, jobTitle, candidate }));
    interview.calendarEventId = event.id;
    interview.calendarOwnerId = user._id;
    await interview.save();
    return { status: 'synced' };
  } catch (e) {
    return { status: 'failed', message: e.message };
  }
}

async function assertNoConflict(interviewerIds, start, end, excludeId) {
  const q = { status: 'scheduled', interviewerIds: { $in: interviewerIds }, scheduledAt: { $lt: end }, endAt: { $gt: start } };
  if (excludeId) q._id = { $ne: excludeId };
  if (await Interview.findOne(q)) throw new ApiError(409, 'An interviewer already has an interview at that time');
}

export async function scheduleInterview({ user, body }) {
  const application = await loadOwnedApplication(body.applicationId, user);
  if (!['Shortlisted', 'Interview Scheduled'].includes(application.status)) {
    throw new ApiError(400, 'Shortlist the candidate before scheduling an interview');
  }
  const interviewerIds = [...new Set(body.interviewerIds.length ? body.interviewerIds : [String(user._id)])];
  const count = await User.countDocuments({ _id: { $in: interviewerIds }, role: 'recruiter', status: 'active' });
  if (count !== interviewerIds.length) throw new ApiError(400, 'Interviewers must be active recruiter accounts');

  const start = body.scheduledAt;
  const end = new Date(start.getTime() + body.durationMins * 60000);
  await assertNoConflict(interviewerIds, start, end);

  const round = (await Interview.countDocuments({ applicationId: application._id, status: { $ne: 'cancelled' } })) + 1;
  const interview = await Interview.create({
    applicationId: application._id, jobId: application.jobId._id, candidateId: application.candidateId,
    scheduledBy: user._id, interviewerIds, round, scheduledAt: start, endAt: end, durationMins: body.durationMins,
    interviewType: body.interviewType, meetingLink: body.meetingLink || '', location: body.location || '',
  });

  if (application.status !== 'Interview Scheduled') {
    pushStatus(application, 'Interview Scheduled', user._id, `Round ${round} interview scheduled`);
    await application.save();
  }
  notify(application.candidateId, `Interview (round ${round}) for ${application.jobId.title} on ${fmt(start)}`, 'interview', '/candidate/interviews');
  interviewerIds.filter((i) => String(i) !== String(user._id)).forEach((i) => notify(i, `You are an interviewer for ${application.jobId.title} on ${fmt(start)}`, 'interview', '/recruiter/interviews'));
  logActivity(user._id, 'interview.scheduled', 'Interview', interview._id);
  const cal = body.addToCalendar ? await syncCreate({ user, interview, jobTitle: application.jobId.title }) : { status: 'not_requested' };
  return { interview, calendar: cal };
}

async function loadEditable(user, id) {
  const interview = await Interview.findById(id).populate('jobId', 'title');
  if (!interview) throw new ApiError(404, 'Interview not found');
  if (String(interview.scheduledBy) !== String(user._id)) throw new ApiError(403, 'Only the recruiter who scheduled this interview can change it');
  if (interview.status !== 'scheduled') throw new ApiError(400, `Interview is already ${interview.status}`);
  return interview;
}

export async function rescheduleInterview({ user, id, body }) {
  const interview = await loadEditable(user, id);
  const duration = body.durationMins || interview.durationMins;
  const end = new Date(body.scheduledAt.getTime() + duration * 60000);
  await assertNoConflict(interview.interviewerIds, body.scheduledAt, end, interview._id);
  interview.scheduledAt = body.scheduledAt;
  interview.durationMins = duration;
  interview.endAt = end;
  if (body.meetingLink !== undefined) interview.meetingLink = body.meetingLink;
  if (body.location !== undefined) interview.location = body.location;
  await interview.save();
  if (interview.calendarEventId) {
    try {
      const candidate = await User.findById(interview.candidateId).select('name email');
      await calendar.updateEvent(interview.calendarOwnerId, interview.calendarEventId, eventDetails({ interview, jobTitle: interview.jobId.title, candidate }));
    } catch (e) { console.error('calendar update failed:', e.message); }
  }
  notify(interview.candidateId, `Interview for ${interview.jobId.title} rescheduled to ${fmt(body.scheduledAt)}`, 'interview', '/candidate/interviews');
  logActivity(user._id, 'interview.rescheduled', 'Interview', interview._id);
  return interview;
}

export async function cancelInterview({ user, id }) {
  const interview = await loadEditable(user, id);
  interview.status = 'cancelled';
  await interview.save();

  // no remaining scheduled interviews -> move application back to Shortlisted
  const remaining = await Interview.countDocuments({ applicationId: interview.applicationId, status: 'scheduled' });
  if (!remaining) {
    const application = await loadOwnedApplication(interview.applicationId, user);
    if (application.status === 'Interview Scheduled') {
      pushStatus(application, 'Shortlisted', user._id, 'Interview cancelled');
      await application.save();
    }
  }
  if (interview.calendarEventId) {
    try { await calendar.deleteEvent(interview.calendarOwnerId, interview.calendarEventId); } catch (e) { console.error('calendar delete failed:', e.message); }
  }
  notify(interview.candidateId, `Interview for ${interview.jobId.title} on ${fmt(interview.scheduledAt)} was cancelled`, 'interview', '/candidate/interviews');
  logActivity(user._id, 'interview.cancelled', 'Interview', interview._id);
  return interview;
}

import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { Interview } from '../models/Interview.js';
import { ApiError } from '../utils/ApiError.js';
import { buildIcs } from '../utils/ics.js';
import * as service from '../services/interview.service.js';

export const schedule = asyncHandler(async (req, res) => {
  const { interview, calendar } = await service.scheduleInterview({ user: req.user, body: req.body });
  ok(res, { ...interview.toObject(), calendar }, 'Interview scheduled', 201);
});
export const reschedule = asyncHandler(async (req, res) => ok(res, await service.rescheduleInterview({ user: req.user, id: req.params.id, body: req.body }), 'Interview rescheduled'));
export const cancel = asyncHandler(async (req, res) => ok(res, await service.cancelInterview({ user: req.user, id: req.params.id }), 'Interview cancelled'));

// candidate -> their interviews; recruiter -> ones they scheduled or are assigned to
export const myInterviews = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'candidate'
    ? { candidateId: req.user._id }
    : { $or: [{ scheduledBy: req.user._id }, { interviewerIds: req.user._id }] };
  const scope = req.query.scope || 'all';
  if (scope === 'upcoming') Object.assign(filter, { status: 'scheduled', scheduledAt: { $gte: new Date() } });
  if (scope === 'past') filter.$and = [{ $or: [{ status: { $ne: 'scheduled' } }, { scheduledAt: { $lt: new Date() } }] }];

  const items = await Interview.find(filter)
    .sort(scope === 'past' ? '-scheduledAt' : 'scheduledAt')
    .limit(100)
    .populate('jobId', 'title')
    .populate('candidateId', 'name email')
    .populate('interviewerIds', 'name');
  ok(res, items);
});

// downloadable .ics file: works with any calendar app, no API or authorization setup needed
export const ics = asyncHandler(async (req, res) => {
  const iv = await Interview.findById(req.params.id).populate('jobId', 'title').populate('candidateId', 'name');
  if (!iv) throw new ApiError(404, 'Interview not found');
  const allowed = [iv.candidateId._id, iv.scheduledBy, ...iv.interviewerIds].map(String);
  if (!allowed.includes(String(req.user._id))) throw new ApiError(403, 'Not allowed');
  res.set({ 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `attachment; filename="interview-${iv._id}.ics"` });
  res.send(buildIcs({
    id: iv._id, title: `Interview for ${iv.jobId.title} (Round ${iv.round})`,
    description: iv.meetingLink ? `Join: ${iv.meetingLink}` : `Interview type: ${iv.interviewType}`,
    location: iv.meetingLink || iv.location || iv.interviewType, start: iv.scheduledAt, end: iv.endAt,
  }));
});

import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { ApiError } from '../utils/ApiError.js';
import { TRANSITIONS } from '../utils/constants.js';
import { fileUrl, removeFile } from '../middleware/upload.js';
import { notify, logActivity } from './notification.service.js';

export async function applyToJob({ user, jobId, file, coverLetter }) {
  try {
    const job = await Job.findById(jobId);
    if (!job || job.status === 'removed') throw new ApiError(404, 'Job not found');
    if (job.status !== 'open') throw new ApiError(400, 'This job is closed for applications');
    if (job.deadline < new Date()) throw new ApiError(400, 'The application deadline has passed');

    let resume;
    if (file) {
      resume = { url: fileUrl(file), originalName: file.originalname };
    } else {
      const profile = await CandidateProfile.findOne({ userId: user._id });
      if (!profile?.resume?.url) throw new ApiError(400, 'Upload a resume or save one in your profile first');
      resume = { url: profile.resume.url, originalName: profile.resume.originalName };
    }

    let application;
    try {
      application = await Application.create({
        jobId, candidateId: user._id, resume, coverLetter,
        statusHistory: [{ status: 'Applied', changedBy: user._id }],
      });
    } catch (e) {
      if (e.code === 11000) throw new ApiError(409, 'You have already applied to this job');
      throw e;
    }
    // NOTE: for strict consistency wrap these two writes in a Mongo transaction (needs a replica set / Atlas)
    await Job.updateOne({ _id: job._id }, { $inc: { applicantCount: 1 } });

    notify(job.postedBy, `${user.name} applied for ${job.title}`, 'application', `/recruiter/jobs/${job._id}/applicants`);
    notify(user._id, `Your application for ${job.title} was submitted`, 'application', '/candidate/applications');
    logActivity(user._id, 'application.created', 'Application', application._id, { jobId });
    return application;
  } catch (e) {
    if (file && e.statusCode) removeFile(fileUrl(file)); // don't keep orphaned uploads
    throw e;
  }
}

export async function loadOwnedApplication(applicationId, user) {
  const application = await Application.findById(applicationId).populate('jobId', 'title postedBy status');
  if (!application) throw new ApiError(404, 'Application not found');
  if (user.role !== 'admin' && String(application.jobId.postedBy) !== String(user._id)) {
    throw new ApiError(403, 'This application does not belong to one of your jobs');
  }
  return application;
}

export function pushStatus(application, status, userId, note) {
  application.status = status;
  application.statusHistory.push({ status, changedBy: userId, note });
  application.lastUpdated = new Date();
}

export async function changeStatus({ user, applicationId, status, note }) {
  const application = await loadOwnedApplication(applicationId, user);
  if (!TRANSITIONS[application.status].includes(status)) {
    throw new ApiError(400, `Cannot move an application from "${application.status}" to "${status}"`);
  }
  pushStatus(application, status, user._id, note);
  await application.save();
  notify(application.candidateId, `Your application for ${application.jobId.title} is now "${status}"`, 'status', '/candidate/applications');
  logActivity(user._id, 'application.status', 'Application', application._id, { status });
  return application;
}

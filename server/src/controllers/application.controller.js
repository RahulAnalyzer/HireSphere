import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { getPage, pageMeta, escapeRegex } from '../utils/pagination.js';
import * as service from '../services/application.service.js';
import { computeMatch } from '../services/matching.service.js';

export const apply = asyncHandler(async (req, res) => {
  const application = await service.applyToJob({ user: req.user, jobId: req.body.jobId, file: req.file, coverLetter: req.body.coverLetter });
  ok(res, application, 'Application submitted', 201);
});

// candidate: own applications only. internal notes and actor ids are stripped.
export const myApplications = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPage(req.query, 10, 100);
  const filter = { candidateId: req.user._id };
  if (req.query.jobId) filter.jobId = String(req.query.jobId);
  if (req.query.status) filter.status = String(req.query.status);
  const [items, total] = await Promise.all([
    Application.find(filter).select('-notes').sort('-appliedAt').skip(skip).limit(limit)
      .populate({ path: 'jobId', select: 'title location jobType status companyId', populate: { path: 'companyId', select: 'name logo' } }),
    Application.countDocuments(filter),
  ]);
  ok(res, items, 'OK', 200, pageMeta(page, limit, total));
});

export const jobApplications = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) throw new ApiError(404, 'Job not found');
  if (req.user.role !== 'admin' && String(job.postedBy) !== String(req.user._id)) throw new ApiError(403, 'Not your job');

  const { page, limit, skip } = getPage(req.query);
  const { status, skills, minExp } = req.query;
  const filter = { jobId: job._id };
  if (status) filter.status = String(status);

  if (skills || minExp) {
    const pf = {};
    if (skills) pf.skills = { $in: String(skills).split(',').map((s) => new RegExp(`^${escapeRegex(s.trim())}$`, 'i')) };
    if (minExp) pf.experienceYears = { $gte: Number(minExp) || 0 };
    const profiles = await CandidateProfile.find(pf).select('userId');
    filter.candidateId = { $in: profiles.map((p) => p.userId) };
  }

  const [items, total] = await Promise.all([
    Application.find(filter).sort('-appliedAt').skip(skip).limit(limit).populate('candidateId', 'name email').lean(),
    Application.countDocuments(filter),
  ]);
  const profiles = await CandidateProfile.find({ userId: { $in: items.map((a) => a.candidateId._id) } })
    .select('userId headline skills experienceYears completion location').lean();
  const byUser = Object.fromEntries(profiles.map((p) => [String(p.userId), p]));
  ok(res, items.map((a) => {
    const profile = byUser[String(a.candidateId._id)] || null;
    return { ...a, profile, match: computeMatch(profile?.skills || [], job.requiredSkills) };
  }), 'OK', 200, pageMeta(page, limit, total));
});

export const getApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id)
    .populate({ path: 'jobId', select: 'title postedBy location', populate: { path: 'companyId', select: 'name' } })
    .populate('candidateId', 'name email');
  if (!application) throw new ApiError(404, 'Application not found');

  const isCandidate = String(application.candidateId._id) === String(req.user._id);
  const isOwnerRecruiter = String(application.jobId.postedBy) === String(req.user._id);
  if (!isCandidate && !isOwnerRecruiter && req.user.role !== 'admin') throw new ApiError(403, 'Not allowed');

  const data = application.toObject();
  if (isCandidate) delete data.notes; // internal notes are never shown to candidates
  ok(res, data);
});

export const updateStatus = asyncHandler(async (req, res) => {
  const application = await service.changeStatus({ user: req.user, applicationId: req.params.id, ...req.body });
  ok(res, application, `Status updated to ${application.status}`);
});

export const addNote = asyncHandler(async (req, res) => {
  const application = await service.loadOwnedApplication(req.params.id, req.user);
  application.notes.push({ by: req.user._id, text: req.body.text });
  await application.save();
  ok(res, application.notes, 'Note added', 201);
});

export const listNotes = asyncHandler(async (req, res) => {
  const application = await service.loadOwnedApplication(req.params.id, req.user);
  await application.populate('notes.by', 'name');
  ok(res, application.notes);
});

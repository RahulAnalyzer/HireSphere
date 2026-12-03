import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';
import { Job } from '../models/Job.js';
import { Company } from '../models/Company.js';
import { getPage, pageMeta, escapeRegex } from '../utils/pagination.js';
import { logActivity } from '../services/notification.service.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { computeMatch } from '../services/matching.service.js';

const SORTS = { newest: '-createdAt', oldest: 'createdAt', salary: '-salaryRange.max', deadline: 'deadline' };

export const createJob = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ recruiterId: req.user._id });
  if (!company) throw new ApiError(400, 'Create your company profile before posting jobs');
  if (env.requireCompanyApproval && company.verificationStatus !== 'approved') {
    throw new ApiError(403, `Your company is ${company.verificationStatus}. Jobs can be posted after admin approval.`);
  }
  const job = await Job.create({ ...req.body, companyId: company._id, postedBy: req.user._id });
  logActivity(req.user._id, 'job.created', 'Job', job._id);
  ok(res, job, 'Job posted', 201);
});

// public: open, non-expired jobs with search / filters / sort / pagination
export const listJobs = asyncHandler(async (req, res) => {
  const { q, location, jobType, minSalary, experience, company, skills, sort } = req.query;
  const { page, limit, skip } = getPage(req.query);
  const filter = { status: 'open', deadline: { $gte: new Date() } };

  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    const companies = await Company.find({ name: rx }).select('_id');
    filter.$or = [{ title: rx }, { requiredSkills: rx }, { description: rx }, { companyId: { $in: companies.map((c) => c._id) } }];
  }
  if (location) filter.location = new RegExp(escapeRegex(location), 'i');
  if (jobType) filter.jobType = String(jobType);
  if (minSalary) filter['salaryRange.max'] = { $gte: Number(minSalary) || 0 };
  if (experience !== undefined && experience !== '') filter.experience = { $lte: Number(experience) || 0 };
  if (company) filter.companyId = String(company);
  if (skills) filter.requiredSkills = { $in: String(skills).split(',').map((s) => new RegExp(`^${escapeRegex(s.trim())}$`, 'i')) };

  const [jobs, total] = await Promise.all([
    Job.find(filter).populate('companyId', 'name logo location industry').sort(SORTS[sort] || SORTS.newest).skip(skip).limit(limit),
    Job.countDocuments(filter),
  ]);
  ok(res, jobs, 'OK', 200, pageMeta(page, limit, total));
});

export const getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).populate('companyId', 'name logo location industry website description');
  if (!job || job.status === 'removed') throw new ApiError(404, 'Job not found');
  ok(res, job);
});

export const myJobs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPage(req.query);
  const filter = { postedBy: req.user._id, status: { $ne: 'removed' } };
  if (req.query.status) filter.status = String(req.query.status);
  const [jobs, total] = await Promise.all([Job.find(filter).sort('-createdAt').skip(skip).limit(limit), Job.countDocuments(filter)]);
  ok(res, jobs, 'OK', 200, pageMeta(page, limit, total));
});

const loadOwned = async (id, user) => {
  const job = await Job.findById(id);
  if (!job || job.status === 'removed') throw new ApiError(404, 'Job not found');
  if (String(job.postedBy) !== String(user._id)) throw new ApiError(403, 'You can only manage your own jobs');
  return job;
};

export const updateJob = asyncHandler(async (req, res) => {
  const job = await loadOwned(req.params.id, req.user);
  job.set(req.body);
  await job.save();
  logActivity(req.user._id, 'job.updated', 'Job', job._id);
  ok(res, job, 'Job updated');
});

export const closeJob = asyncHandler(async (req, res) => {
  const job = await loadOwned(req.params.id, req.user);
  job.status = 'closed';
  await job.save();
  logActivity(req.user._id, 'job.closed', 'Job', job._id);
  ok(res, job, 'Job closed');
});

// soft delete: applications and history stay intact for reports
export const deleteJob = asyncHandler(async (req, res) => {
  const job = await loadOwned(req.params.id, req.user);
  job.status = 'removed';
  await job.save();
  logActivity(req.user._id, 'job.deleted', 'Job', job._id);
  ok(res, null, 'Job deleted');
});

export const matchForJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).select('requiredSkills status');
  if (!job || job.status === 'removed') throw new ApiError(404, 'Job not found');
  const profile = await CandidateProfile.findOne({ userId: req.user._id }).select('skills');
  ok(res, { ...computeMatch(profile?.skills || [], job.requiredSkills), profileHasSkills: Boolean(profile?.skills?.length) });
});

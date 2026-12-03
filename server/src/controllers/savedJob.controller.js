import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { SavedJob } from '../models/SavedJob.js';
import { Job } from '../models/Job.js';

export const saveJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job || job.status === 'removed') throw new ApiError(404, 'Job not found');
  await SavedJob.updateOne({ userId: req.user._id, jobId: job._id }, { $setOnInsert: { userId: req.user._id, jobId: job._id } }, { upsert: true });
  ok(res, null, 'Job saved', 201);
});

export const unsaveJob = asyncHandler(async (req, res) => {
  await SavedJob.deleteOne({ userId: req.user._id, jobId: req.params.jobId });
  ok(res, null, 'Removed from saved jobs');
});

export const savedIds = asyncHandler(async (req, res) => {
  const items = await SavedJob.find({ userId: req.user._id }).select('jobId');
  ok(res, items.map((i) => String(i.jobId)));
});

export const listSaved = asyncHandler(async (req, res) => {
  const items = await SavedJob.find({ userId: req.user._id })
    .sort('-createdAt')
    .populate({ path: 'jobId', populate: { path: 'companyId', select: 'name logo location' } });
  ok(res, items.filter((i) => i.jobId && i.jobId.status !== 'removed').map((i) => i.jobId));
});

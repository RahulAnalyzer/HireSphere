import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { User } from '../models/User.js';
import { Company } from '../models/Company.js';
import { Job } from '../models/Job.js';
import { Report } from '../models/Report.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { getPage, pageMeta, escapeRegex } from '../utils/pagination.js';
import { notify, logActivity } from '../services/notification.service.js';

const paged = async (model, filter, req, { sort = '-createdAt', populate } = {}) => {
  const { page, limit, skip } = getPage(req.query, 15);
  let query = model.find(filter).sort(sort).skip(skip).limit(limit);
  (populate || []).forEach((p) => (query = query.populate(p)));
  const [items, total] = await Promise.all([query, model.countDocuments(filter)]);
  return { items, meta: pageMeta(page, limit, total) };
};

export const listUsers = asyncHandler(async (req, res) => {
  const f = {};
  if (req.query.role) f.role = String(req.query.role);
  if (req.query.status) f.status = String(req.query.status);
  if (req.query.q) { const rx = new RegExp(escapeRegex(req.query.q), 'i'); f.$or = [{ name: rx }, { email: rx }]; }
  const { items, meta } = await paged(User, f, req);
  ok(res, items, 'OK', 200, meta);
});

export const setUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role === 'admin') throw new ApiError(403, 'Admin accounts cannot be changed here');
  user.status = req.body.status;
  await user.save();
  logActivity(req.user._id, `user.${user.status}`, 'User', user._id);
  ok(res, user.toSafe(), `User is now ${user.status}`);
});

export const listCompanies = asyncHandler(async (req, res) => {
  const f = {};
  if (req.query.verificationStatus) f.verificationStatus = String(req.query.verificationStatus);
  const { items, meta } = await paged(Company, f, req, { populate: [{ path: 'recruiterId', select: 'name email' }] });
  ok(res, items, 'OK', 200, meta);
});

export const listJobs = asyncHandler(async (req, res) => {
  const f = {};
  if (req.query.status) f.status = String(req.query.status);
  if (req.query.q) f.title = new RegExp(escapeRegex(req.query.q), 'i');
  const { items, meta } = await paged(Job, f, req, { populate: [{ path: 'companyId', select: 'name' }] });
  ok(res, items, 'OK', 200, meta);
});

export const moderateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, 'Job not found');
  job.status = req.body.status;
  await job.save();
  notify(job.postedBy, `Your job "${job.title}" was set to "${job.status}" by an admin`, 'system', '/recruiter/jobs');
  logActivity(req.user._id, `job.moderated.${job.status}`, 'Job', job._id);
  ok(res, job, `Job set to ${job.status}`);
});

export const listReports = asyncHandler(async (req, res) => {
  const f = {};
  if (req.query.status) f.status = String(req.query.status);
  const { items, meta } = await paged(Report, f, req, { populate: [{ path: 'reporterId', select: 'name email' }] });
  ok(res, items, 'OK', 200, meta);
});

export const resolveReport = asyncHandler(async (req, res) => {
  const report = await Report.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!report) throw new ApiError(404, 'Report not found');
  notify(report.reporterId, `Your report was ${report.status}`, 'report');
  logActivity(req.user._id, `report.${report.status}`, 'Report', report._id);
  ok(res, report);
});

export const listLogs = asyncHandler(async (req, res) => {
  const f = {};
  if (req.query.action) f.action = new RegExp(escapeRegex(req.query.action), 'i');
  const { items, meta } = await paged(ActivityLog, f, req, { sort: '-timestamp', populate: [{ path: 'userId', select: 'name role' }] });
  ok(res, items, 'OK', 200, meta);
});

// any logged-in user can report a job or a user
export const createReport = asyncHandler(async (req, res) => {
  const report = await Report.create({ ...req.body, reporterId: req.user._id });
  const admins = await User.find({ role: 'admin' }).select('_id');
  admins.forEach((a) => notify(a._id, `New ${report.targetType} report received`, 'report', '/admin/reports'));
  ok(res, report, 'Report submitted. Thank you.', 201);
});

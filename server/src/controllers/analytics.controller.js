import mongoose from 'mongoose';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';
import { User } from '../models/User.js';
import { Company } from '../models/Company.js';
import { Report } from '../models/Report.js';

const toMap = (rows) => Object.fromEntries(rows.map((r) => [r._id, r.count]));
const group = (field) => [{ $group: { _id: field, count: { $sum: 1 } } }];
const since = (days) => new Date(Date.now() - days * 86400000);
const dayTrend = (match, dateField) => [
  { $match: { ...match, [dateField]: { $gte: since(30) } } },
  { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: `$${dateField}` } }, count: { $sum: 1 } } },
  { $sort: { _id: 1 } },
];
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);

export const recruiterAnalytics = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ postedBy: req.user._id, status: { $ne: 'removed' } }).select('status');
  let ids = jobs.map((j) => j._id);
  // optional ?jobId= narrows every number below to one of the recruiter's own jobs
  if (req.query.jobId && mongoose.isValidObjectId(req.query.jobId)) ids = ids.filter((i) => String(i) === req.query.jobId);
  const match = { jobId: { $in: ids } };

  const [byStatus, reached, perJob, hired, trend, upcoming] = await Promise.all([
    // stage-wise: where candidates are RIGHT NOW
    Application.aggregate([{ $match: match }, ...group('$status')]),
    // funnel: how many applications EVER reached each stage (uses status history, so skipped stages still count correctly)
    Application.aggregate([
      { $match: match }, { $unwind: '$statusHistory' },
      { $group: { _id: { app: '$_id', stage: '$statusHistory.status' } } },
      { $group: { _id: '$_id.stage', count: { $sum: 1 } } },
    ]),
    // applications per job with outcomes and selection rate
    Application.aggregate([
      { $match: match },
      { $group: {
        _id: '$jobId',
        applications: { $sum: 1 },
        shortlisted: { $sum: { $cond: [{ $in: ['Shortlisted', '$statusHistory.status'] }, 1, 0] } },
        interviewed: { $sum: { $cond: [{ $in: ['Interview Scheduled', '$statusHistory.status'] }, 1, 0] } },
        selected: { $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] } },
        rejected: { $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] } },
      } },
      { $lookup: { from: 'jobs', localField: '_id', foreignField: '_id', as: 'job' } }, { $unwind: '$job' },
      { $project: { title: '$job.title', status: '$job.status', applications: 1, shortlisted: 1, interviewed: 1, selected: 1, rejected: 1,
        selectionRate: { $round: [{ $multiply: [{ $divide: ['$selected', '$applications'] }, 100] }, 1] } } },
      { $sort: { applications: -1 } },
    ]),
    // average days from applying to being selected
    Application.aggregate([
      { $match: { ...match, status: 'Selected' } },
      { $addFields: { selectedAt: { $arrayElemAt: [{ $map: { input: { $filter: { input: '$statusHistory', cond: { $eq: ['$$this.status', 'Selected'] } } }, in: '$$this.at' } }, 0] } } },
      { $group: { _id: null, avgMs: { $avg: { $subtract: ['$selectedAt', '$appliedAt'] } } } },
    ]),
    Application.aggregate(dayTrend(match, 'appliedAt')),
    Interview.countDocuments({ scheduledBy: req.user._id, status: 'scheduled', scheduledAt: { $gte: new Date() } }),
  ]);

  const statusMap = toMap(byStatus);
  const reach = toMap(reached);
  const total = Object.values(statusMap).reduce((a, b) => a + b, 0);

  const stages = [['Applied', total], ['Shortlisted', reach.Shortlisted || 0], ['Interview', reach['Interview Scheduled'] || 0], ['Selected', reach.Selected || 0]];
  const funnel = stages.map(([stage, count], i) => ({
    stage, count,
    fromPrevious: i === 0 ? 100 : pct(count, stages[i - 1][1]),
    fromApplied: pct(count, total),
  }));

  ok(res, {
    totalJobs: jobs.length,
    activeJobs: jobs.filter((j) => j.status === 'open').length,
    totalApplications: total,
    byStatus: statusMap,
    funnel,
    perJob,
    selected: statusMap.Selected || 0,
    selectionRate: pct(statusMap.Selected || 0, total),
    rejectionRate: pct(statusMap.Rejected || 0, total),
    hireRate: pct(statusMap.Selected || 0, total), // kept for the dashboard card
    avgDaysToHire: hired[0]?.avgMs != null ? Math.round((hired[0].avgMs / 86400000) * 10) / 10 : null,
    topJobs: perJob.slice(0, 5).map((j) => ({ title: j.title, count: j.applications })),
    trend, upcomingInterviews: upcoming,
  });
});

export const adminAnalytics = asyncHandler(async (req, res) => {
  const [users, companies, jobs, apps, trend, openReports] = await Promise.all([
    User.aggregate(group('$role')),
    Company.aggregate(group('$verificationStatus')),
    Job.aggregate(group('$status')),
    Application.aggregate(group('$status')),
    Application.aggregate(dayTrend({}, 'appliedAt')),
    Report.countDocuments({ status: 'open' }),
  ]);
  ok(res, { users: toMap(users), companies: toMap(companies), jobs: toMap(jobs), applications: toMap(apps), trend, openReports });
});

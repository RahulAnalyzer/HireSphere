import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { Interview } from '../models/Interview.js';
import { InterviewFeedback } from '../models/InterviewFeedback.js';
import { loadOwnedApplication } from '../services/application.service.js';
import { computeTotal } from '../services/scorecard.service.js';
import { logActivity } from '../services/notification.service.js';

export const submitFeedback = asyncHandler(async (req, res) => {
  const interview = await Interview.findById(req.body.interviewId);
  if (!interview) throw new ApiError(404, 'Interview not found');
  const allowed = [interview.scheduledBy, ...interview.interviewerIds].map(String);
  if (!allowed.includes(String(req.user._id))) throw new ApiError(403, 'You are not an interviewer for this interview');
  if (interview.status === 'cancelled') throw new ApiError(400, 'This interview was cancelled');

  const feedback = await InterviewFeedback.create({
    interviewId: interview._id, applicationId: interview.applicationId, interviewerId: req.user._id,
    ratings: req.body.ratings, totalScore: computeTotal(req.body.ratings),
    comments: req.body.comments, recommendation: req.body.recommendation,
  }).catch((e) => { throw e.code === 11000 ? new ApiError(409, 'You already submitted feedback for this interview') : e; });

  if (interview.status === 'scheduled') { interview.status = 'completed'; await interview.save(); }
  logActivity(req.user._id, 'feedback.submitted', 'Interview', interview._id);
  ok(res, feedback, 'Feedback submitted', 201);
});

// full history across rounds + averages
export const feedbackForApplication = asyncHandler(async (req, res) => {
  await loadOwnedApplication(req.params.applicationId, req.user); // ownership check
  const items = await InterviewFeedback.find({ applicationId: req.params.applicationId })
    .populate('interviewerId', 'name')
    .populate('interviewId', 'round scheduledAt')
    .sort('createdAt');

  const rounds = {};
  items.forEach((f) => {
    const r = f.interviewId?.round || 0;
    (rounds[r] ||= []).push(f.totalScore);
  });
  const avg = (a) => Math.round((a.reduce((s, n) => s + n, 0) / a.length) * 10) / 10;
  const summary = {
    rounds: Object.entries(rounds).map(([round, s]) => ({ round: Number(round), average: avg(s), count: s.length })),
    overallAverage: items.length ? avg(items.map((f) => f.totalScore)) : null,
  };
  ok(res, { feedback: items, summary });
});

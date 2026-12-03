import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { env } from '../config/env.js';
import * as auth from '../services/auth.service.js';
import { User } from '../models/User.js';

export const register = asyncHandler(async (req, res) => ok(res, await auth.register(req.body), 'Registered successfully', 201));
export const login = asyncHandler(async (req, res) => ok(res, await auth.login(req.body), 'Logged in'));
export const me = asyncHandler(async (req, res) => ok(res, req.user.toSafe()));

export const forgotPassword = asyncHandler(async (req, res) => {
  const url = await auth.forgotPassword(req.body.email);
  // the link is only echoed in development so you can test without an email provider
  ok(res, env.nodeEnv !== 'production' && url ? { devResetUrl: url } : null, 'If that email exists, a reset link has been sent');
});

export const resetPassword = asyncHandler(async (req, res) => {
  await auth.resetPassword(req.params.token, req.body.password);
  ok(res, null, 'Password updated. You can log in now.');
});

export const changePassword = asyncHandler(async (req, res) => {
  await auth.changePassword(req.user._id, req.body.currentPassword, req.body.newPassword);
  ok(res, null, 'Password changed');
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.user._id, { name: req.body.name }, { new: true, runValidators: true });
  ok(res, user.toSafe(), 'Profile updated');
});

export const listRecruiters = asyncHandler(async (req, res) => {
  const q = { role: 'recruiter', status: 'active' };
  if (req.query.q) q.name = new RegExp(String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  ok(res, await User.find(q).select('name email').sort('name').limit(20));
});

import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { env } from '../config/env.js';
import * as calendar from '../services/calendar.service.js';

export const status = asyncHandler(async (req, res) =>
  ok(res, { configured: calendar.isConfigured(), connected: Boolean(await calendar.getConnection(req.user._id)) }));

export const connect = asyncHandler(async (req, res) => ok(res, { url: calendar.getAuthUrl(req.user._id) }));

// public: Google redirects the browser here
export const callback = asyncHandler(async (req, res) => {
  const back = `${env.clientUrl}/recruiter/interviews`;
  if (req.query.error) return res.redirect(`${back}?calendar=denied`);
  try {
    await calendar.handleCallback(String(req.query.code || ''), String(req.query.state || ''));
    res.redirect(`${back}?calendar=connected`);
  } catch (e) {
    console.error('calendar callback failed:', e.message);
    res.redirect(`${back}?calendar=error`);
  }
});

export const disconnect = asyncHandler(async (req, res) => {
  await calendar.disconnect(req.user._id);
  ok(res, null, 'Google Calendar disconnected');
});

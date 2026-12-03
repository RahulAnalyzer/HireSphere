import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { CalendarConnection } from '../models/CalendarConnection.js';
import { ApiError } from '../utils/ApiError.js';
import { encrypt, decrypt } from '../utils/crypto.js';

const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const API = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
const SCOPE = 'https://www.googleapis.com/auth/calendar.events';

const { clientId, clientSecret, redirectUri } = env.google;
export const isConfigured = () => Boolean(clientId && clientSecret);

export const getConnection = (userId) => CalendarConnection.findOne({ userId });

// Step 1: send the user to Google's consent screen. `state` proves who started the flow.
export function getAuthUrl(userId) {
  if (!isConfigured()) throw new ApiError(503, 'Google Calendar is not configured on this server');
  const state = jwt.sign({ id: String(userId), p: 'gcal' }, env.jwtSecret, { expiresIn: '10m' });
  const q = new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, response_type: 'code', scope: SCOPE, access_type: 'offline', prompt: 'consent', state });
  return `${AUTH_URL}?${q}`;
}

const tokenRequest = async (params) => {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, ...params }),
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.error_description || data.error || 'Google token error'), { google: data.error });
  return data;
};

// Step 2: Google redirects back with ?code&state; store the refresh token (encrypted).
export async function handleCallback(code, state) {
  let payload;
  try { payload = jwt.verify(state, env.jwtSecret); } catch { throw new ApiError(400, 'Connection link expired. Please try again.'); }
  if (payload.p !== 'gcal') throw new ApiError(400, 'Invalid state');
  const tokens = await tokenRequest({ code, grant_type: 'authorization_code', redirect_uri: redirectUri });
  if (!tokens.refresh_token) throw new ApiError(400, 'Google did not return offline access. Remove HireSphere from your Google account permissions and try again.');
  await CalendarConnection.findOneAndUpdate(
    { userId: payload.id },
    { userId: payload.id, refreshTokenEnc: encrypt(tokens.refresh_token), scope: tokens.scope },
    { upsert: true, new: true }
  );
  return payload.id;
}

export const disconnect = (userId) => CalendarConnection.deleteOne({ userId });

async function accessToken(userId) {
  const conn = await CalendarConnection.findOne({ userId }).select('+refreshTokenEnc');
  if (!conn) throw new ApiError(400, 'Connect your Google Calendar first');
  try {
    const t = await tokenRequest({ refresh_token: decrypt(conn.refreshTokenEnc), grant_type: 'refresh_token' });
    return t.access_token;
  } catch (e) {
    if (e.google === 'invalid_grant') { await conn.deleteOne(); throw new ApiError(400, 'Google access was revoked. Please reconnect your calendar.'); }
    throw e;
  }
}

const eventBody = ({ title, description, location, start, end, attendees }) => ({
  summary: title, description, location,
  start: { dateTime: new Date(start).toISOString() },
  end: { dateTime: new Date(end).toISOString() },
  attendees: (attendees || []).filter(Boolean).map((email) => ({ email })),
  reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 30 }] },
});

const call = async (userId, url, method, body) => {
  const token = await accessToken(userId);
  const res = await fetch(url, { method, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(502, `Google Calendar error: ${data.error?.message || res.status}`);
  return data;
};

export const createEvent = (userId, details) => call(userId, `${API}?sendUpdates=all`, 'POST', eventBody(details));
export const updateEvent = (userId, eventId, details) => call(userId, `${API}/${eventId}?sendUpdates=all`, 'PATCH', eventBody(details));
export const deleteEvent = (userId, eventId) => call(userId, `${API}/${eventId}?sendUpdates=all`, 'DELETE');

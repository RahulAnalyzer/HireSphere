import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { ApiError } from '../utils/ApiError.js';
import { sendEmail } from '../utils/sendEmail.js';
import { logActivity } from './notification.service.js';

const signToken = (user) => jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

export async function register({ name, email, password, role }) {
  if (await User.findOne({ email })) throw new ApiError(409, 'An account with this email already exists');
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, role });
  if (role === 'candidate') await CandidateProfile.create({ userId: user._id });
  logActivity(user._id, 'user.registered', 'User', user._id, { role });
  return { token: signToken(user), user: user.toSafe() };
}

export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  // same message for unknown email / wrong password
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw new ApiError(401, 'Invalid email or password');
  if (user.status !== 'active') throw new ApiError(403, `Your account is ${user.status}. Contact support.`);
  return { token: signToken(user), user: user.toSafe() };
}

export async function forgotPassword(email) {
  const user = await User.findOne({ email });
  if (!user) return null; // do not reveal whether the email exists
  const token = crypto.randomBytes(32).toString('hex');
  user.resetTokenHash = sha256(token);
  user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();
  const url = `${env.clientUrl}/reset-password/${token}`;
  await sendEmail({ to: user.email, subject: 'Reset your HireSphere password', text: `Reset link (valid 15 min): ${url}` });
  return url;
}

export async function resetPassword(token, password) {
  const user = await User.findOne({ resetTokenHash: sha256(token), resetTokenExpires: { $gt: new Date() } }).select('+resetTokenHash +resetTokenExpires');
  if (!user) throw new ApiError(400, 'Reset link is invalid or has expired');
  user.passwordHash = await bcrypt.hash(password, 10);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();
}

export async function changePassword(userId, currentPassword, newPassword) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) throw new ApiError(400, 'Current password is incorrect');
  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();
}

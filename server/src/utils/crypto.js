import crypto from 'crypto';
import { env } from '../config/env.js';

// AES-256-GCM, used to keep third-party refresh tokens encrypted at rest
const key = crypto.createHash('sha256').update(env.jwtSecret).digest();

export const encrypt = (text) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), enc].map((b) => b.toString('hex')).join('.');
};

export const decrypt = (payload) => {
  const [iv, tag, enc] = payload.split('.').map((h) => Buffer.from(h, 'hex'));
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(enc), decipher.final()]).toString('utf8');
};

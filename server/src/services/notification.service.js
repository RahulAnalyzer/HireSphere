import { Notification } from '../models/Notification.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { emitToUser } from '../socket.js';

// Saves the notification, then pushes it live over Socket.IO if the user is online.
// Fire-and-forget: a failed notification must never break the main request.
export const notify = (userId, message, type = 'system', link = '') =>
  Notification.create({ userId, message, type, link })
    .then((n) => { emitToUser(userId, 'notification', n); return n; })
    .catch((e) => console.error('notify failed', e.message));

export const logActivity = (userId, action, entityType = '', entityId, meta) =>
  ActivityLog.create({ userId, action, entityType, entityId, meta }).catch((e) => console.error('log failed', e.message));

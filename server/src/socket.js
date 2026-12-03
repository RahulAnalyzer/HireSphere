import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from './config/env.js';
import { User } from './models/User.js';

let io;

// Every connection is authenticated with the same JWT as the REST API,
// then placed in a private room named after the user.
export function initSocket(server) {
  io = new Server(server, { cors: { origin: env.clientOrigins, credentials: true } });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication required'));
      const payload = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(payload.id).select('status');
      if (!user || user.status !== 'active') return next(new Error('Account is not active'));
      socket.data.userId = String(user._id);
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => socket.join(`user:${socket.data.userId}`));
  return io;
}

export const emitToUser = (userId, event, payload) => {
  if (io) io.to(`user:${String(userId)}`).emit(event, payload);
};

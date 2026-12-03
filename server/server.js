import http from 'http';
import app from './src/app.js';
import { env } from './src/config/env.js';
import { connectDB } from './src/config/db.js';
import { initSocket } from './src/socket.js';

const server = http.createServer(app);
initSocket(server); // Socket.IO shares the same HTTP server and port

await connectDB();
server.listen(env.port, () => console.info(`HireSphere API running on :${env.port} (${env.nodeEnv})`));

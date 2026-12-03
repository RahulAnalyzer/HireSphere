import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

// allow the React app (different origin) to display uploaded images
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: env.clientOrigins, credentials: true }));
app.use(express.json({ limit: '1mb' }));
if (env.nodeEnv !== 'test') app.use(morgan('dev'));

// NOTE: dev-only static serving. In production use cloud storage with signed URLs for resumes.
app.use('/uploads', express.static(path.resolve('uploads')));
app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);
export default app;

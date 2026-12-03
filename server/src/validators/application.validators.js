import { z } from 'zod';
import { objectId } from './common.js';

export const applySchema = z.object({ jobId: objectId, coverLetter: z.string().trim().max(2000).optional() });
export const statusSchema = z.object({
  status: z.enum(['Under Review', 'Shortlisted', 'Selected', 'Rejected']),
  note: z.string().trim().max(1000).optional(),
});
export const noteSchema = z.object({ text: z.string().trim().min(1).max(1000) });

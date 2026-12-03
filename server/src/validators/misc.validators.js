import { z } from 'zod';
import { objectId } from './common.js';

export const reportSchema = z.object({
  targetType: z.enum(['job', 'user']),
  targetId: objectId,
  reason: z.string().trim().min(10, 'Please describe the problem (min 10 characters)').max(1000),
});
export const resolveReportSchema = z.object({
  status: z.enum(['resolved', 'dismissed']),
  resolutionNote: z.string().trim().max(500).optional(),
});
export const userStatusSchema = z.object({ status: z.enum(['active', 'suspended', 'inactive']) });
export const moderateJobSchema = z.object({ status: z.enum(['open', 'closed', 'removed']) });

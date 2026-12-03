import { z } from 'zod';
import { optionalUrl } from './common.js';

export const companySchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(3000).optional(),
  website: optionalUrl,
  industry: z.string().trim().max(80).optional(),
  location: z.string().trim().max(120).optional(),
});
export const updateCompanySchema = companySchema.partial();
export const verifySchema = z.object({
  verificationStatus: z.enum(['approved', 'rejected']),
  note: z.string().trim().max(500).optional(),
});

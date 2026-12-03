import { z } from 'zod';
import { JOB_TYPES } from '../utils/constants.js';

const list = z.array(z.string().trim().min(1)).default([]);

const base = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(20, 'Description must be at least 20 characters'),
  responsibilities: list,
  qualifications: list,
  jobType: z.enum(JOB_TYPES),
  location: z.string().trim().min(2),
  experience: z.coerce.number().min(0).max(40).default(0),
  salaryRange: z
    .object({ min: z.coerce.number().min(0), max: z.coerce.number().min(0), currency: z.string().default('INR') })
    .refine((s) => s.max >= s.min, 'Maximum salary must be at least the minimum'),
  requiredSkills: z.array(z.string().trim().min(1)).min(1, 'Add at least one skill'),
  deadline: z.coerce.date().refine((d) => d > new Date(), 'Deadline must be in the future'),
  vacancyCount: z.coerce.number().int().min(1).default(1),
});

export const createJobSchema = base;
export const updateJobSchema = base.partial();

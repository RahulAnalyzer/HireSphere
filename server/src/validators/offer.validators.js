import { z } from 'zod';
import { objectId } from './common.js';

const fields = {
  designation: z.string().trim().min(2).max(120),
  annualSalary: z.coerce.number().positive('Salary must be greater than 0'),
  joiningDate: z.coerce.date().refine((d) => d > new Date(), 'Joining date must be in the future'),
  workLocation: z.string().trim().min(2).max(160),
  probationMonths: z.coerce.number().int().min(0).max(12).default(0),
  benefits: z.array(z.string().trim().min(1).max(120)).max(15).default([]),
  validUntil: z.coerce.date().refine((d) => d > new Date(), 'Offer expiry must be in the future'),
  notes: z.string().trim().max(1000).optional(),
};
export const createOfferSchema = z.object({ applicationId: objectId, ...fields });
export const updateOfferSchema = z.object(fields);
export const respondSchema = z.object({ decision: z.enum(['accepted', 'declined']) });

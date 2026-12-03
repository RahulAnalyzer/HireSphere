import { z } from 'zod';
import { optionalUrl } from './common.js';

const year = z.coerce.number().int().min(1950).max(2100).optional();

export const profileSchema = z
  .object({
    headline: z.string().trim().max(140),
    bio: z.string().trim().max(2000),
    phone: z.string().trim().regex(/^[0-9+\-\s()]{7,20}$/, 'Invalid phone number').or(z.literal('')),
    location: z.string().trim().max(120),
    experienceYears: z.coerce.number().min(0).max(50),
    education: z.array(z.object({ institution: z.string().trim().min(1), degree: z.string().trim().optional(), field: z.string().trim().optional(), startYear: year, endYear: year })).max(10),
    experience: z.array(z.object({ company: z.string().trim().min(1), title: z.string().trim().min(1), from: z.string().optional(), to: z.string().optional(), current: z.boolean().optional(), description: z.string().max(1000).optional() })).max(15),
    skills: z.array(z.string().trim().min(1).max(40)).max(40),
    certifications: z.array(z.object({ name: z.string().trim().min(1), issuer: z.string().trim().optional(), year })).max(15),
    projects: z.array(z.object({ title: z.string().trim().min(1), description: z.string().max(1000).optional(), link: optionalUrl })).max(15),
    achievements: z.array(z.string().trim().min(1).max(200)).max(15),
    links: z.object({ linkedin: optionalUrl, github: optionalUrl }),
  })
  .partial();

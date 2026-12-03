import { z } from 'zod';

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
export const optionalUrl = z.string().trim().url('Must be a valid URL').or(z.literal('')).optional();

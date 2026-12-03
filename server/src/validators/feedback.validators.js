import { z } from 'zod';
import { objectId } from './common.js';
import { SCORE_MAX } from '../utils/constants.js';

const score = (key) => z.coerce.number().min(0).max(SCORE_MAX[key], `Max ${SCORE_MAX[key]}`);

export const feedbackSchema = z.object({
  interviewId: objectId,
  ratings: z.object({
    technical: score('technical'),
    problemSolving: score('problemSolving'),
    communication: score('communication'),
    practical: score('practical'),
    confidence: score('confidence'),
  }),
  comments: z.string().trim().max(3000).optional(),
  recommendation: z.enum(['strong_hire', 'hire', 'hold', 'no_hire']),
});

import { SCORE_MAX } from '../utils/constants.js';

export const computeTotal = (ratings) => Object.keys(SCORE_MAX).reduce((sum, k) => sum + Number(ratings[k] || 0), 0);

import mongoose from 'mongoose';
import { ApiError } from './ApiError.js';

// Validates ObjectId route params, e.g. idParams(router, 'id', 'jobId')
export const idParams = (router, ...names) =>
  names.forEach((n) =>
    router.param(n, (req, res, next, val) =>
      mongoose.isValidObjectId(val) ? next() : next(new ApiError(400, `Invalid ${n}`))
    )
  );

import { Router } from 'express';
import * as c from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { registerSchema, loginSchema, forgotSchema, resetSchema, changePasswordSchema, updateMeSchema } from '../validators/auth.validators.js';

export const authRouter = Router();
authRouter.use(authLimiter);
authRouter.post('/register', validate(registerSchema), c.register);
authRouter.post('/login', validate(loginSchema), c.login);
authRouter.get('/me', authenticate, c.me);
authRouter.post('/forgot-password', validate(forgotSchema), c.forgotPassword);
authRouter.post('/reset-password/:token', validate(resetSchema), c.resetPassword);
authRouter.patch('/change-password', authenticate, validate(changePasswordSchema), c.changePassword);

export const userRouter = Router();
userRouter.use(authenticate);
userRouter.patch('/me', validate(updateMeSchema), c.updateMe);
userRouter.get('/recruiters', authorize('recruiter'), c.listRecruiters);

import { Router } from 'express';
import * as c from '../controllers/analytics.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();
router.use(authenticate);
router.get('/recruiter', authorize('recruiter'), c.recruiterAnalytics);
router.get('/admin', authorize('admin'), c.adminAnalytics);
export default router;

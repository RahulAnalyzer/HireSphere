import { Router } from 'express';
import * as c from '../controllers/calendar.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();
router.get('/google/callback', c.callback); // no auth header: the browser is redirected here by Google
router.use(authenticate, authorize('recruiter'));
router.get('/status', c.status);
router.get('/google/connect', c.connect);
router.delete('/google', c.disconnect);
export default router;

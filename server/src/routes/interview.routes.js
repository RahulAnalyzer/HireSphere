import { Router } from 'express';
import * as c from '../controllers/interview.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { scheduleSchema, rescheduleSchema } from '../validators/interview.validators.js';
import { idParams } from '../utils/idParams.js';

const router = Router();
idParams(router, 'id');
router.use(authenticate);
router.post('/', authorize('recruiter'), validate(scheduleSchema), c.schedule);
router.get('/my', authorize('candidate', 'recruiter'), c.myInterviews);
router.get('/:id/ics', authorize('candidate', 'recruiter'), c.ics);
router.patch('/:id', authorize('recruiter'), validate(rescheduleSchema), c.reschedule);
router.patch('/:id/cancel', authorize('recruiter'), c.cancel);
export default router;

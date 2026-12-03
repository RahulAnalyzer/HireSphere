import { Router } from 'express';
import * as c from '../controllers/feedback.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { feedbackSchema } from '../validators/feedback.validators.js';
import { idParams } from '../utils/idParams.js';

const router = Router();
idParams(router, 'applicationId');
router.use(authenticate, authorize('recruiter'));
router.post('/', validate(feedbackSchema), c.submitFeedback);
router.get('/application/:applicationId', c.feedbackForApplication);
export default router;

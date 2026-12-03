import { Router } from 'express';
import * as c from '../controllers/job.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { createJobSchema, updateJobSchema } from '../validators/job.validators.js';
import { idParams } from '../utils/idParams.js';

const router = Router();
idParams(router, 'id');
router.get('/', c.listJobs);
router.get('/mine/list', authenticate, authorize('recruiter'), c.myJobs); // before /:id
router.post('/', authenticate, authorize('recruiter'), validate(createJobSchema), c.createJob);
router.get('/:id/match', authenticate, authorize('candidate'), c.matchForJob);
router.get('/:id', c.getJob);
router.put('/:id', authenticate, authorize('recruiter'), validate(updateJobSchema), c.updateJob);
router.patch('/:id/close', authenticate, authorize('recruiter'), c.closeJob);
router.delete('/:id', authenticate, authorize('recruiter'), c.deleteJob);
export default router;

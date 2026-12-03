import { Router } from 'express';
import * as c from '../controllers/savedJob.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { idParams } from '../utils/idParams.js';

const router = Router();
idParams(router, 'jobId');
router.use(authenticate, authorize('candidate'));
router.get('/', c.listSaved);
router.get('/ids', c.savedIds);
router.post('/:jobId', c.saveJob);
router.delete('/:jobId', c.unsaveJob);
export default router;

import { Router } from 'express';
import * as c from '../controllers/notification.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { idParams } from '../utils/idParams.js';

const router = Router();
idParams(router, 'id');
router.use(authenticate);
router.get('/', c.list);
router.patch('/read-all', c.markAllRead);
router.patch('/:id/read', c.markRead);
export default router;

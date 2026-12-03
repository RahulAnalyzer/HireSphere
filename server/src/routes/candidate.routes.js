import { Router } from 'express';
import * as c from '../controllers/candidate.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { uploadPdf, uploadImage, cloudUpload } from '../middleware/upload.js';
import { profileSchema } from '../validators/candidate.validators.js';
import { idParams } from '../utils/idParams.js';

const router = Router();
idParams(router, 'userId');
router.use(authenticate);
router.get('/me', authorize('candidate'), c.getMyProfile);
router.put('/me', authorize('candidate'), validate(profileSchema), c.updateMyProfile);
router.post('/me/resume/parse', authorize('candidate'), uploadPdf.single('resume'), c.parseResume);
router.post('/me/resume', authorize('candidate'), uploadPdf.single('resume'), cloudUpload('resumes'), c.uploadResume);
router.post('/me/avatar', authorize('candidate'), uploadImage.single('avatar'), cloudUpload('avatars'), c.uploadAvatar);
router.get('/:userId', authorize('recruiter', 'admin'), c.getCandidateForRecruiter);
export default router;

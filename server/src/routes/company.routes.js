import { Router } from 'express';
import * as c from '../controllers/company.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { uploadImage, cloudUpload } from '../middleware/upload.js';
import { companySchema, updateCompanySchema, verifySchema } from '../validators/company.validators.js';
import { idParams } from '../utils/idParams.js';

const router = Router();
idParams(router, 'id');
router.post('/', authenticate, authorize('recruiter'), validate(companySchema), c.createCompany);
router.get('/me', authenticate, authorize('recruiter'), c.getMyCompany);
router.get('/:id', c.getCompany);
router.put('/:id', authenticate, authorize('recruiter'), validate(updateCompanySchema), c.updateCompany);
router.post('/:id/logo', authenticate, authorize('recruiter'), uploadImage.single('logo'), cloudUpload('logos'), c.uploadLogo);
router.patch('/:id/verify', authenticate, authorize('admin'), validate(verifySchema), c.verifyCompany);
export default router;

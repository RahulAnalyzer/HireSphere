import { Router } from 'express';
import * as c from '../controllers/admin.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { reportSchema, resolveReportSchema, userStatusSchema, moderateJobSchema } from '../validators/misc.validators.js';
import { idParams } from '../utils/idParams.js';

export const adminRouter = Router();
idParams(adminRouter, 'id');
adminRouter.use(authenticate, authorize('admin'));
adminRouter.get('/users', c.listUsers);
adminRouter.patch('/users/:id/status', validate(userStatusSchema), c.setUserStatus);
adminRouter.get('/companies', c.listCompanies);
adminRouter.get('/jobs', c.listJobs);
adminRouter.patch('/jobs/:id/moderate', validate(moderateJobSchema), c.moderateJob);
adminRouter.get('/reports', c.listReports);
adminRouter.patch('/reports/:id', validate(resolveReportSchema), c.resolveReport);
adminRouter.get('/activity-logs', c.listLogs);

export const reportRouter = Router();
reportRouter.post('/', authenticate, validate(reportSchema), c.createReport);

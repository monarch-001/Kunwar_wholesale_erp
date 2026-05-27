import { Router } from 'express';
import { getDashboardStats, getSalesReport } from './reports.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { checkTenant } from '../../middlewares/tenant.middleware.js';

const router = Router();

router.use(authenticate, checkTenant);

router.get('/dashboard', getDashboardStats);
router.get('/sales', getSalesReport);

export default router;

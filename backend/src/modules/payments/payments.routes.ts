import { Router } from 'express';
import { recordTransaction, getTransactions, getDailySummary } from './payments.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { checkTenant } from '../../middlewares/tenant.middleware.js';

const router = Router();

router.use(authenticate, checkTenant);

router.post('/', recordTransaction);
router.get('/', getTransactions);
router.get('/summary/daily', getDailySummary);

export default router;

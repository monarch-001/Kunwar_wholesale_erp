import { Router } from 'express';
import { createBill, getBills, getBillById } from './billing.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { checkTenant } from '../../middlewares/tenant.middleware.js';

const router = Router();

router.use(authenticate, checkTenant);

router.post('/', createBill);
router.get('/', getBills);
router.get('/:id', getBillById);

export default router;

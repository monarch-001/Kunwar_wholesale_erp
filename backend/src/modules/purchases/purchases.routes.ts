import { Router } from 'express';
import { createPurchase, getPurchases } from './purchases.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { checkTenant } from '../../middlewares/tenant.middleware.js';

const router = Router();

router.use(authenticate, checkTenant);

router.post('/', createPurchase);
router.get('/', getPurchases);

export default router;

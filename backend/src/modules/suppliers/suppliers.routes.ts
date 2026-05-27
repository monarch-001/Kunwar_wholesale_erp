import { Router } from 'express';
import { createSupplier, getSuppliers, getSupplierById } from './suppliers.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { checkTenant } from '../../middlewares/tenant.middleware.js';

const router = Router();

router.use(authenticate, checkTenant);

router.post('/', createSupplier);
router.get('/', getSuppliers);
router.get('/:id', getSupplierById);

export default router;

import { Router } from 'express';
import { createCustomer, getCustomers, getCustomerById } from './customers.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { checkTenant } from '../../middlewares/tenant.middleware.js';

const router = Router();

router.use(authenticate, checkTenant);

router.post('/', createCustomer);
router.get('/', getCustomers);
router.get('/:id', getCustomerById);

export default router;

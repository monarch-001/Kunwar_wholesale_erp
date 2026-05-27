import { Router } from 'express';
import { createProduct, getProducts, getProductById, updateProduct, deleteProduct, updateStock } from './inventory.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { checkTenant } from '../../middlewares/tenant.middleware.js';

const router = Router();

router.use(authenticate, checkTenant);

router.post('/products', createProduct);
router.get('/products', getProducts);
router.get('/products/:id', getProductById);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);
router.post('/stock/adjust', updateStock);

export default router;

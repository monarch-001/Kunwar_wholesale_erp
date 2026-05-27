import { Router } from 'express';
import { createTemplate, getTemplates, deleteTemplate } from './packs.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { checkTenant } from '../../middlewares/tenant.middleware.js';

const router = Router();

router.use(authenticate, checkTenant);

router.post('/', createTemplate);
router.get('/', getTemplates);
router.delete('/:id', deleteTemplate);

export default router;

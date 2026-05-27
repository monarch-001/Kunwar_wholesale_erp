import { Router } from 'express';
import multer from 'multer';
import { uploadInvoice, uploadLabel } from './ocr.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { checkTenant } from '../../middlewares/tenant.middleware.js';

const router = Router();
const upload = multer({ dest: 'uploads/' });

router.use(authenticate, checkTenant);

router.post('/upload', upload.single('invoice'), uploadInvoice);
router.post('/label', upload.single('label'), uploadLabel);

export default router;

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import authRoutes from './modules/auth/auth.routes.js';
import inventoryRoutes from './modules/inventory/inventory.routes.js';
import packRoutes from './modules/packs/packs.routes.js';
import purchaseRoutes from './modules/purchases/purchases.routes.js';
import billingRoutes from './modules/billing/billing.routes.js';
import customerRoutes from './modules/customers/customers.routes.js';
import supplierRoutes from './modules/suppliers/suppliers.routes.js';
import paymentRoutes from './modules/payments/payments.routes.js';
import reportsRoutes from './modules/reports/reports.routes.js';
import ocrRoutes from './modules/ocr/ocr.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/packs', packRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/ocr', ocrRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'FootwearFlow ERP API is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

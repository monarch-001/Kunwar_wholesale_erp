import { Request, Response } from 'express';
import { PaymentService } from './payments.service.js';
import { createPaymentSchema } from './payments.schema.js';

const paymentService = new PaymentService();

export const recordTransaction = async (req: Request, res: Response) => {
  try {
    const validatedData = createPaymentSchema.parse(req.body);
    const transaction = await paymentService.recordTransaction(req.organizationId as string, validatedData);
    res.status(201).json(transaction);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to record transaction' });
  }
};

export const getTransactions = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate, type } = req.query;
    const transactions = await paymentService.getTransactions(req.organizationId as string, {
      startDate: startDate as string,
      endDate: endDate as string,
      type: type as any,
    });
    res.status(200).json(transactions);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to fetch transactions' });
  }
};

export const getDailySummary = async (req: Request, res: Response) => {
  try {
    const summary = await paymentService.getDailySummary(req.organizationId as string);
    res.status(200).json(summary);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to fetch summary' });
  }
};

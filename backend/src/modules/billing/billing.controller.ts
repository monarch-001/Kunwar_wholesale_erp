import { Request, Response } from 'express';
import { BillingService } from './billing.service.js';
import { createBillSchema } from './billing.schema.js';

const billingService = new BillingService();

export const createBill = async (req: Request, res: Response) => {
  try {
    const validatedData = createBillSchema.parse(req.body);
    const bill = await billingService.createBill(
      req.user!.id as string,
      req.organizationId as string,
      validatedData
    );
    res.status(201).json(bill);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to create bill' });
  }
};

export const getBills = async (req: Request, res: Response) => {
  try {
    const result = await billingService.getBills(req.organizationId as string, req.query);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to fetch bills' });
  }
};

export const getBillById = async (req: Request, res: Response) => {
  try {
    const bill = await billingService.getBillById(req.organizationId as string, req.params.id as string);
    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }
    res.status(200).json(bill);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to fetch bill' });
  }
};

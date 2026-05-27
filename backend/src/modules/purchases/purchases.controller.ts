import { Request, Response } from 'express';
import { PurchaseService } from './purchases.service.js';
import { createPurchaseSchema } from './purchases.schema.js';

const purchaseService = new PurchaseService();

export const createPurchase = async (req: Request, res: Response) => {
  try {
    const validatedData = createPurchaseSchema.parse(req.body);
    const purchase = await purchaseService.createPurchase(
      req.user!.id as string,
      req.organizationId as string,
      validatedData
    );
    res.status(201).json(purchase);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to record purchase' });
  }
};

export const getPurchases = async (req: Request, res: Response) => {
  try {
    const purchases = await purchaseService.getPurchases(req.organizationId as string);
    res.status(200).json(purchases);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to fetch purchases' });
  }
};

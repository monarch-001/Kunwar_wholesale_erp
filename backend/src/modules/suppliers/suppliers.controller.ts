import { Request, Response } from 'express';
import { SupplierService } from './suppliers.service.js';
import { createSupplierSchema } from './suppliers.schema.js';

const supplierService = new SupplierService();

export const createSupplier = async (req: Request, res: Response) => {
  try {
    const validatedData = createSupplierSchema.parse(req.body);
    const supplier = await supplierService.createSupplier(req.organizationId as string, validatedData);
    res.status(201).json(supplier);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to create supplier' });
  }
};

export const getSuppliers = async (req: Request, res: Response) => {
  try {
    const result = await supplierService.getSuppliers(req.organizationId as string, req.query);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to fetch suppliers' });
  }
};

export const getSupplierById = async (req: Request, res: Response) => {
  try {
    const supplier = await supplierService.getSupplierById(req.organizationId as string, req.params.id as string);
    if (!supplier) {
      return res.status(404).json({ message: 'Supplier not found' });
    }
    res.status(200).json(supplier);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to fetch supplier' });
  }
};

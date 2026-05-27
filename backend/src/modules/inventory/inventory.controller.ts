import { Request, Response } from 'express';
import { InventoryService } from './inventory.service.js';
import { createProductSchema } from './inventory.schema.js';

const inventoryService = new InventoryService();

export const createProduct = async (req: Request, res: Response) => {
  try {
    const validatedData = createProductSchema.parse(req.body);
    const product = await inventoryService.createProduct(req.organizationId as string, validatedData);
    res.status(201).json(product);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to create product' });
  }
};

export const getProducts = async (req: Request, res: Response) => {
  try {
    const result = await inventoryService.getProducts(req.organizationId as string, req.query);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to fetch products' });
  }
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const product = await inventoryService.getProductById(req.organizationId as string, req.params.id as string);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.status(200).json(product);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to fetch product' });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const validatedData = createProductSchema.parse(req.body);
    const product = await inventoryService.updateProduct(req.organizationId!, req.params.id as string, validatedData);
    res.status(200).json(product);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to update product' });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    await inventoryService.deleteProduct(req.organizationId!, req.params.id as string);
    res.status(200).json({ message: 'Product deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to delete product' });
  }
};

export const updateStock = async (req: Request, res: Response) => {
  try {
    const { variantId, quantity, type, referenceId } = req.body;
    await inventoryService.updateStock(variantId, req.organizationId!, quantity, type, referenceId);
    res.status(200).json({ message: 'Stock updated successfully' });
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to update stock' });
  }
};

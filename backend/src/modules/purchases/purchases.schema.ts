import { z } from 'zod';

export const purchaseItemSchema = z.object({
  variantId: z.string().uuid(),
  quantity: z.number().int().positive(),
  purchasePrice: z.number().min(0),
});

export const createPurchaseSchema = z.object({
  supplierId: z.string().uuid(),
  invoiceNumber: z.string().optional(),
  purchaseDate: z.string().optional(),
  items: z.array(purchaseItemSchema).min(1),
  totalAmount: z.number().min(0),
});

export type CreatePurchaseInput = z.infer<typeof createPurchaseSchema>;

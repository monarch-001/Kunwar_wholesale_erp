import { z } from 'zod';

export const billItemSchema = z.object({
  variantId: z.string().uuid(),
  quantity: z.number().int().positive(),
  sellingPrice: z.number().min(0),
});

export const billChargeSchema = z.object({
  label: z.string(),
  amount: z.number().min(0),
  chargeType: z.enum(['ADDITION', 'DEDUCTION', 'TAX', 'DISCOUNT']),
});

export const createBillSchema = z.object({
  customerId: z.string().uuid().optional(),
  items: z.array(billItemSchema).min(1),
  charges: z.array(billChargeSchema).optional(),
  discount: z.number().min(0).default(0), // Kept for legacy support
  tax: z.number().min(0).default(0), // Kept for legacy support
  dueDate: z.string().optional(), // ISO Date string
});

export type CreateBillInput = z.infer<typeof createBillSchema>;

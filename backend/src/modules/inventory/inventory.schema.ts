import { z } from 'zod';

export const variantSchema = z.object({
  size: z.string().min(1),
  color: z.string().optional(),
  sku: z.string().optional(),
  barcode: z.string().optional(),
  mrp: z.number().min(0).optional(),
  sellingPrice: z.number().min(0),
  avgPurchasePrice: z.number().min(0).optional().default(0),
});

export const createProductSchema = z.object({
  name: z.string().min(2),
  code: z.string().optional(),
  description: z.string().optional(),
  brand: z.string().optional(),
  category: z.string().optional(),
  variants: z.array(variantSchema).min(1),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type VariantInput = z.infer<typeof variantSchema>;

import { z } from 'zod';

export const packageBreakdownSchema = z.object({
  size: z.string().min(1),
  quantity: z.number().int().positive(),
});

export const createPackageTemplateSchema = z.object({
  name: z.string().min(2),
  packageType: z.enum(['PURCHASE', 'SALES']),
  description: z.string().optional(),
  tags: z.string().optional(),
  isActive: z.boolean().default(true),
  breakdowns: z.array(packageBreakdownSchema).min(1),
});

export type CreatePackageTemplateInput = z.infer<typeof createPackageTemplateSchema>;

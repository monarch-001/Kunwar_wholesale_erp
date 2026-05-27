import { z } from 'zod';

export const createSupplierSchema = z.object({
  name: z.string().min(2),
  contactPerson: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  address: z.string().optional(),
});

export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;

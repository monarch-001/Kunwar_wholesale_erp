import { z } from 'zod';

export const createPaymentSchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE', 'PURCHASE', 'SALE', 'REFUND']),
  amount: z.number().positive(),
  mode: z.enum(['CASH', 'UPI', 'BANK_TRANSFER', 'MIXED']),
  referenceId: z.string().optional(),
  customerId: z.string().optional(),
  supplierId: z.string().optional(),
  description: z.string().optional(),
  transactionDate: z.string().optional(),
});

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;

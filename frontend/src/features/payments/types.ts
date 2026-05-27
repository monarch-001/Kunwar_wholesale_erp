export type TransactionType = 'INCOME' | 'EXPENSE' | 'PURCHASE' | 'SALE' | 'REFUND';
export type PaymentMode = 'CASH' | 'UPI' | 'BANK_TRANSFER' | 'MIXED';

export interface PaymentTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  mode: PaymentMode;
  referenceId?: string;
  customerId?: string;
  customer?: any;
  supplierId?: string;
  supplier?: any;
  description?: string;
  transactionDate: string;
  createdAt: string;
}

export interface CreatePaymentInput {
  type: TransactionType;
  amount: number;
  mode: PaymentMode;
  referenceId?: string;
  customerId?: string;
  supplierId?: string;
  description?: string;
  transactionDate?: string;
}

export interface DailySummary {
  totalIn: number;
  totalOut: number;
  netCash: number;
  count: number;
}

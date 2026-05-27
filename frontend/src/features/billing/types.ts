export interface BillItem {
  variantId: string;
  quantity: number;
  sellingPrice: number;
  variant?: any;
}

export interface BillCharge {
  label: string;
  amount: number;
  chargeType: 'ADDITION' | 'DEDUCTION' | 'TAX' | 'DISCOUNT';
}

export interface Bill {
  id: string;
  billNumber: string;
  totalAmount: number;
  discount: number;
  tax: number;
  billDate: string;
  customerId?: string;
  customer?: any;
  items: BillItem[];
  charges?: BillCharge[];
  createdAt: string;
}

export interface CreateBillInput {
  customerId?: string;
  items: BillItem[];
  charges?: BillCharge[];
  discount?: number;
  tax?: number;
  totalAmount: number;
  paymentMode: 'CASH' | 'UPI' | 'BANK_TRANSFER' | 'MIXED';
}

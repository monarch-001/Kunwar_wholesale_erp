export interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  balance: number;
  outstandingBalance: number;
  advanceBalance: number;
  ledgerEntries?: any[];
  _count?: {
    bills: number;
  };
  createdAt: string;
}

export interface CreateCustomerInput {
  name: string;
  phone?: string;
  email?: string;
  address?: string;
}

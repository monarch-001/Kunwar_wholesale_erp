export interface Supplier {
  id: string;
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  balance: number;
  outstandingBalance: number;
  advanceBalance: number;
  ledgerEntries?: any[];
  _count?: {
    purchases: number;
  };
  createdAt: string;
}

export interface CreateSupplierInput {
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
}

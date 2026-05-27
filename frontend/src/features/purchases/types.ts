export interface PurchaseItem {
  variantId: string;
  quantity: number;
  purchasePrice: number;
  variant?: any; // For includes
}

export interface Purchase {
  id: string;
  supplierId: string;
  totalAmount: number;
  invoiceNumber?: string;
  purchaseDate: string;
  items: PurchaseItem[];
  createdAt: string;
}

export interface CreatePurchaseInput {
  supplierId: string;
  invoiceNumber?: string;
  purchaseDate?: string;
  items: PurchaseItem[];
  totalAmount: number;
}

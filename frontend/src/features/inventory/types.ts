export interface Variant {
  id?: string;
  size: string;
  color?: string;
  sku?: string;
  barcode?: string;
  mrp?: number;
  sellingPrice: number;
  avgPurchasePrice: number;
  currentStock: number;
}

export interface Product {
  id: string;
  name: string;
  code?: string;
  description?: string;
  brand?: string;
  category?: string;
  variants: Variant[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductInput {
  name: string;
  code?: string;
  description?: string;
  brand?: string;
  category?: string;
  variants: Omit<Variant, 'id' | 'currentStock'>[];
}

import api from './api';
import { Product, CreateProductInput } from '../features/inventory/types';

export const inventoryService = {
  getProducts: async (params?: any): Promise<{ products: Product[], metadata: any }> => {
    const response = await api.get('/inventory/products', { params });
    return response.data;
  },
  getProductById: async (id: string): Promise<Product> => {
    const response = await api.get(`/inventory/products/${id}`);
    return response.data;
  },
  createProduct: async (data: CreateProductInput): Promise<Product> => {
    const response = await api.post('/inventory/products', data);
    return response.data;
  },
  updateProduct: async (id: string, data: CreateProductInput): Promise<Product> => {
    const response = await api.put(`/inventory/products/${id}`, data);
    return response.data;
  },
  deleteProduct: async (id: string): Promise<void> => {
    await api.delete(`/inventory/products/${id}`);
  },
  adjustStock: async (data: { variantId: string; quantity: number; type: 'IN' | 'OUT' | 'ADJUSTMENT'; referenceId?: string }): Promise<void> => {
    await api.post('/inventory/stock/adjust', data);
  },
};

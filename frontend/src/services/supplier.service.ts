import api from './api';
import { Supplier, CreateSupplierInput } from '../features/suppliers/types';

export const supplierService = {
  getSuppliers: async (params?: any): Promise<{ suppliers: Supplier[], metadata: any }> => {
    const response = await api.get('/suppliers', { params });
    return response.data;
  },
  getSupplierById: async (id: string): Promise<Supplier> => {
    const response = await api.get(`/suppliers/${id}`);
    return response.data;
  },
  createSupplier: async (data: CreateSupplierInput): Promise<Supplier> => {
    const response = await api.post('/suppliers', data);
    return response.data;
  },
};

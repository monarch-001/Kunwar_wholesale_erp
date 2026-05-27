import api from './api';
import { Bill, CreateBillInput } from '../features/billing/types';

export const billingService = {
  getBills: async (params?: any): Promise<{ bills: Bill[], metadata: any }> => {
    const response = await api.get('/billing', { params });
    return response.data;
  },
  getBillById: async (id: string): Promise<Bill> => {
    const response = await api.get(`/billing/${id}`);
    return response.data;
  },
  createBill: async (data: CreateBillInput): Promise<Bill> => {
    const response = await api.post('/billing', data);
    return response.data;
  },
};

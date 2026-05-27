import api from './api';
import { Purchase, CreatePurchaseInput } from '../features/purchases/types';

export const purchaseService = {
  getPurchases: async (): Promise<Purchase[]> => {
    const response = await api.get('/purchases');
    return response.data;
  },
  createPurchase: async (data: CreatePurchaseInput): Promise<Purchase> => {
    const response = await api.post('/purchases', data);
    return response.data;
  },
};

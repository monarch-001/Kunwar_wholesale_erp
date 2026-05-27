import api from './api';
import { PaymentTransaction, CreatePaymentInput, DailySummary } from '../features/payments/types';

export const paymentService = {
  getTransactions: async (params?: any): Promise<PaymentTransaction[]> => {
    const response = await api.get('/payments', { params });
    return response.data;
  },
  recordTransaction: async (data: CreatePaymentInput): Promise<PaymentTransaction> => {
    const response = await api.post('/payments', data);
    return response.data;
  },
  recordCustomerPayment: async (data: { customerId: string, amount: number, paymentMode: string, notes?: string }): Promise<any> => {
    const response = await api.post('/payments/customer', data);
    return response.data;
  },
  recordSupplierPayment: async (data: { supplierId: string, amount: number, paymentMode: string, notes?: string }): Promise<any> => {
    const response = await api.post('/payments/supplier', data);
    return response.data;
  },
  getDailySummary: async (): Promise<DailySummary> => {
    const response = await api.get('/payments/summary/daily');
    return response.data;
  },
};

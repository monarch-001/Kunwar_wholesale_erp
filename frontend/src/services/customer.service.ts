import api from './api';
import { Customer, CreateCustomerInput } from '../features/customers/types';

export const customerService = {
  getCustomers: async (params?: any): Promise<{ customers: Customer[], metadata: any }> => {
    const response = await api.get('/customers', { params });
    return response.data;
  },
  getCustomerById: async (id: string): Promise<Customer> => {
    const response = await api.get(`/customers/${id}`);
    return response.data;
  },
  createCustomer: async (data: CreateCustomerInput): Promise<Customer> => {
    const response = await api.post('/customers', data);
    return response.data;
  },
};

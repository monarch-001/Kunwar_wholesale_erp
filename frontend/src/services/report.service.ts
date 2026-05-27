import api from './api';

export const reportService = {
  getDashboardStats: async () => {
    const response = await api.get('/reports/dashboard');
    return response.data;
  },
  getSalesReport: async (startDate: string, endDate: string) => {
    const response = await api.get('/reports/sales', { params: { startDate, endDate } });
    return response.data;
  },
};

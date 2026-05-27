import api from './api';
import { LoginInput, SignupInput } from '../features/auth/types';

export const authService = {
  signup: async (data: SignupInput) => {
    const response = await api.post('/auth/signup', data);
    return response.data;
  },
  login: async (data: LoginInput) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },
  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },
};

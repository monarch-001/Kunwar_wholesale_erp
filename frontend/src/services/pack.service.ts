import api from './api';
import { PackageTemplate, CreatePackageTemplateInput } from '../features/packs/types';

export const packageService = {
  getTemplates: async (): Promise<PackageTemplate[]> => {
    const response = await api.get('/packs');
    return response.data;
  },
  createTemplate: async (data: CreatePackageTemplateInput): Promise<PackageTemplate> => {
    const response = await api.post('/packs', data);
    return response.data;
  },
  deleteTemplate: async (id: string): Promise<void> => {
    await api.delete(`/packs/${id}`);
  },
};

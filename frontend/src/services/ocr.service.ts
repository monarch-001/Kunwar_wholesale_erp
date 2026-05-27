import api from './api';

export const ocrService = {
  uploadInvoice: async (file: File) => {
    const formData = new FormData();
    formData.append('invoice', file);

    const response = await api.post('/ocr/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

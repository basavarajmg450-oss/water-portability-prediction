import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const predictSingle = async (data) => {
  const response = await api.post('/predict', data);
  return response.data;
};

export const predictBatch = async (data) => {
  const response = await api.post('/predict/batch', { items: data });
  return response.data;
};

export const predictBatchCSV = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post('/predict/batch/csv', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export default api;

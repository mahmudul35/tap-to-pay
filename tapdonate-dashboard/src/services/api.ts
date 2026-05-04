import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: { email: string; password: string; name: string; role?: string; organizationId?: string }) =>
    api.post('/auth/register', data),
  getProfile: () => api.get('/auth/profile'),
};

// Organizations
export const orgApi = {
  getAll: () => api.get('/organizations'),
  getById: (id: string) => api.get(`/organizations/${id}`),
  create: (data: Record<string, unknown>) => api.post('/organizations', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/organizations/${id}`, data),
  disable: (id: string) => api.patch(`/organizations/${id}/disable`),
  getOnboardingLink: (id: string) => api.get(`/organizations/${id}/onboarding-link`),
};

// Campaigns
export const campaignApi = {
  getAll: (params?: Record<string, string>) => api.get('/campaigns', { params }),
  getById: (id: string) => api.get(`/campaigns/${id}`),
  create: (data: Record<string, unknown>) => api.post('/campaigns', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/campaigns/${id}`, data),
  delete: (id: string) => api.delete(`/campaigns/${id}`),
};

// Terminals
export const terminalApi = {
  getAll: (params?: Record<string, string>) => api.get('/terminals', { params }),
  getById: (id: string) => api.get(`/terminals/${id}`),
  register: (data: Record<string, unknown>) => api.post('/terminals/register', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/terminals/${id}`, data),
};

// Payments
export const paymentApi = {
  createPayment: (data: { amount: number; currency: string; terminalId: string; campaignId: string }) =>
    api.post('/payments/create', data),
  cancelPayment: (terminalId: string) =>
    api.post('/payments/cancel', { terminalId }),
  getTransactions: (params?: Record<string, string>) =>
    api.get('/payments/transactions', { params }),
  getMetrics: (params?: Record<string, string>) =>
    api.get('/payments/metrics', { params }),
};

export default api;

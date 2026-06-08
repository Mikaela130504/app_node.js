import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  console.warn('VITE_API_URL no esta configurada. Define la URL publica del backend.');
}

const api = axios.create({
  baseURL: API_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('medical_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.response?.data?.error || error.message;
    return Promise.reject(new Error(message));
  }
);

export const authApi = {
  login: (credentials) => api.post('/api/auth/login', credentials).then((res) => res.data),
  profile: () => api.get('/api/auth/profile').then((res) => res.data),
  register: (payload) => api.post('/api/auth/register', payload).then((res) => res.data),
};

export const patientsApi = {
  list: () => api.get('/api/patients').then((res) => res.data),
  get: (id) => api.get(`/api/patients/${id}`).then((res) => res.data),
  create: (payload) => api.post('/api/patients', payload).then((res) => res.data),
  update: (id, payload) => api.put(`/api/patients/${id}`, payload).then((res) => res.data),
  remove: (id) => api.delete(`/api/patients/${id}`).then((res) => res.data),
};

export const appointmentsApi = {
  list: () => api.get('/api/appointments').then((res) => res.data),
  create: (payload) => api.post('/api/appointments', payload).then((res) => res.data),
  update: (payload) => api.put('/api/appointments', payload).then((res) => res.data),
  remove: (payload) => api.delete('/api/appointments', { data: payload }).then((res) => res.data),
};

export default api;

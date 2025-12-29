// API Service - Handles all API calls using Axios
import axios from 'axios';

const API_BASE_URL = '/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats')
};

// Student API
export const studentAPI = {
  getAll: (page = 1, limit = 10, search = '') => {
    return api.get('/students', { params: { page, limit, search } });
  },
  getById: (id) => api.get(`/students/${id}`),
  create: (formData) => {
    return api.post('/students', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  update: (id, formData) => {
    return api.put(`/students/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  delete: (id) => api.delete(`/students/${id}`)
};

// Book API
export const bookAPI = {
  getAll: (page = 1, limit = 10, search = '') => {
    return api.get('/books', { params: { page, limit, search } });
  },
  getAvailable: () => api.get('/books/available'),
  getById: (id) => api.get(`/books/${id}`),
  create: (data) => api.post('/books', data),
  update: (id, data) => api.put(`/books/${id}`, data),
  delete: (id) => api.delete(`/books/${id}`)
};

// Borrow API
export const borrowAPI = {
  getAll: (page = 1, limit = 10, search = '') => {
    return api.get('/borrow', { params: { page, limit, search } });
  },
  getById: (id) => api.get(`/borrow/${id}`),
  create: (data) => api.post('/borrow', data),
  update: (id, data) => api.put(`/borrow/${id}`, data),
  returnBook: (id) => api.post(`/borrow/${id}/return`),
  delete: (id) => api.delete(`/borrow/${id}`)
};

export default api;

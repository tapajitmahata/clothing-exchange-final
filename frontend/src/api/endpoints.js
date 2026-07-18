import api from './axios';

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  deleteAccount: () => api.delete('/auth/profile'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.put(`/auth/reset-password/${token}`, { password }),
};

export const listingApi = {
  getAll: (params) => api.get('/listings', { params }),
  getOne: (id) => api.get(`/listings/${id}`),
  getMine: () => api.get('/listings/mine'),
  create: (data) => api.post('/listings', data),
  update: (id, data) => api.put(`/listings/${id}`, data),
  remove: (id) => api.delete(`/listings/${id}`),
  toggleSave: (id) => api.post(`/listings/${id}/save`),
};

export const swapApi = {
  getAll: (params) => api.get('/swap', { params }),
  create: (data) => api.post('/swap', data),
  update: (id, status) => api.put(`/swap/${id}`, { status }),
};

export const messageApi = {
  getWith: (userId) => api.get('/messages', { params: { with: userId } }),
  send: (data) => api.post('/messages', data),
};

export const notificationApi = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

export const uploadApi = {
  images: (files) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('images', file));
    return api.post('/uploads', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
};

export const reportApi = {
  create: (data) => api.post('/reports', data),
  mine: () => api.get('/reports/mine'),
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserStatus: (id, isActive) => api.put(`/admin/users/${id}/status`, { isActive }),
  getListings: (params) => api.get('/admin/listings', { params }),
  removeListing: (id) => api.delete(`/admin/listings/${id}`),
  getReports: () => api.get('/admin/reports'),
  resolveReport: (id, data) => api.put(`/admin/reports/${id}`, data),
  getAnalytics: () => api.get('/analytics'),
};

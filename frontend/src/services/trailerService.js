import api from './api';

export const trailerService = {
  getAll: (params) => api.get('/trailers', { params }),
  getById: (id) => api.get(`/trailers/${id}`),
  create: (data) => api.post('/trailers', data),
  update: (id, data) => api.put(`/trailers/${id}`, data),
  delete: (id) => api.delete(`/trailers/${id}`),
};

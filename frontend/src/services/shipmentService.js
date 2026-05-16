import api from './api';

export const shipmentService = {
  getAll: (params) => api.get('/shipments', { params }),
  getById: (id) => api.get(`/shipments/${id}`),
  create: (data) => api.post('/shipments', data),
  update: (id, data) => api.put(`/shipments/${id}`, data),
  delete: (id) => api.delete(`/shipments/${id}`),
  assignTrailer: (id, remorqueId) => api.patch(`/shipments/${id}/assign-trailer`, { remorqueId }),
  updateStatus: (id, statut, commentaire) => api.patch(`/shipments/${id}/status`, { statut, commentaire }),
};

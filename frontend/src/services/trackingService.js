import api from './api';

export const trackingService = {
  getAll: () => api.get('/tracking'),
  getByShipment: (shipmentId) => api.get(`/tracking/${shipmentId}`),
  addEntry: (shipmentId, data) => api.post(`/tracking/${shipmentId}`, data),
};

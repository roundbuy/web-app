import api from './api';

const postageService = {
  getCarriers: async () => {
    const response = await api.get('/postage/carriers');
    return response.data;
  },

  getZones: async () => {
    const response = await api.get('/postage/zones');
    return response.data;
  },

  calculateRate: async (data) => {
    const response = await api.post('/postage/calculate', data);
    return response.data;
  },

  getShipments: async () => {
    const response = await api.get('/postage/shipments');
    return response.data;
  },

  createShipment: async (data) => {
    const response = await api.post('/postage/shipments', data);
    return response.data;
  },

  getShipmentById: async (id) => {
    const response = await api.get(`/postage/shipments/${id}`);
    return response.data;
  },
};

export default postageService;

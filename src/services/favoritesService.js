import api from './api';

const favoritesService = {
    getUserFavorites: async ({ page = 1, limit = 50 } = {}) => {
        const response = await api.get('/favorites', { params: { page, limit } });
        return response.data;
    },

    addToFavorites: async (advertisementId) => {
        const response = await api.post('/favorites', { advertisement_id: advertisementId });
        return response.data;
    },

    removeFromFavorites: async (advertisementId) => {
        const response = await api.delete(`/favorites/${advertisementId}`);
        return response.data;
    },
};

export default favoritesService;

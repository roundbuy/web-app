import api from './api';

const eventService = {
    getAllEvents: async () => {
        try {
            const response = await api.get('/mobile-app/events');
            return response.data;
        } catch (error) {
            console.error('Get all events error:', error);
            throw error;
        }
    },

    getEventById: async (id) => {
        try {
            const response = await api.get(`/mobile-app/events/${id}`);
            return response.data;
        } catch (error) {
            console.error('Get event error:', error);
            throw error;
        }
    },

    followEvent: async (id) => {
        try {
            const response = await api.post(`/mobile-app/events/${id}/follow`);
            return response.data;
        } catch (error) {
            console.error('Follow event error:', error);
            throw error;
        }
    },

    unfollowEvent: async (id) => {
        try {
            const response = await api.post(`/mobile-app/events/${id}/unfollow`);
            return response.data;
        } catch (error) {
            console.error('Unfollow event error:', error);
            throw error;
        }
    },

    subscribeEvent: async (id) => {
        try {
            const response = await api.post(`/mobile-app/events/${id}/subscribe`);
            return response.data;
        } catch (error) {
            console.error('Subscribe event error:', error);
            throw error;
        }
    }
};

export default eventService;

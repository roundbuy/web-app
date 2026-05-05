import api from './api';

const feedbackService = {
    getMyFeedbacks: async (limit = 50, offset = 0) => {
        const response = await api.get('/feedbacks/my-feedbacks', { params: { limit, offset } });
        return response.data;
    },

    getGiveFeedbackList: async () => {
        const response = await api.get('/feedbacks/eligible');
        return response.data;
    },

    submitFeedback: async ({ advertisementId, rating, comment }) => {
        const response = await api.post('/feedbacks', { advertisement_id: advertisementId, rating, comment });
        return response.data;
    },

    getFeedbackStatus: async (limit = 50, offset = 0) => {
        const response = await api.get('/feedbacks/given', { params: { limit, offset } });
        return response.data;
    },
};

export default feedbackService;

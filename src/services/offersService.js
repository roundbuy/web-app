import api from './api';

/**
 * Offers Service for Web App
 * Handles all offers-related API calls
 */

/**
 * Get all offers for the current user
 */
export const getUserOffers = async (params = {}) => {
    try {
        const response = await api.get('/offers', { params });
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Get offers for a specific advertisement
 */
export const getAdvertisementOffers = async (id) => {
    try {
        const response = await api.get(`/offers/advertisement/${id}`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Get offer statistics
 */
export const getOfferStats = async () => {
    try {
        const response = await api.get('/offers/stats');
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Accept an offer
 */
export const acceptOffer = async (id) => {
    try {
        const response = await api.post(`/offers/${id}/accept`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Decline an offer
 */
export const declineOffer = async (id) => {
    try {
        const response = await api.post(`/offers/${id}/reject`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Create a new offer
 */
export const createOffer = async (data) => {
    try {
        const response = await api.post('/offers', data);
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Buy item instantly
 */
export const buyItem = async (advertisementId) => {
    try {
        const response = await api.post('/offers/buy', { advertisementId });
        return response.data;
    } catch (error) {
        throw error;
    }
};

export default {
    getUserOffers,
    getAdvertisementOffers,
    getOfferStats,
    acceptOffer,
    declineOffer,
    createOffer,
    buyItem,
};

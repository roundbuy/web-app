import api from './api';

/**
 * Settings Service
 * Handles user preferences and app settings
 */
export const settingsService = {
    /**
     * Get user's country and general preferences
     */
    getUserPreferences: async () => {
        try {
            const response = await api.get('/settings/preferences');
            return response.data;
        } catch (error) {
            console.error('Get user preferences error:', error);
            throw error;
        }
    },

    /**
     * Update user's preferences (currency, etc.)
     */
    updatePreferences: async (preferences) => {
        try {
            const response = await api.put('/settings/preferences', preferences);
            return response.data;
        } catch (error) {
            console.error('Update preferences error:', error);
            throw error;
        }
    },

    /**
     * Get offer floor rules (min % + tooltip text) from server.
     * Returns safe defaults if the request fails so the UI never breaks.
     */
    getOfferRules: async () => {
        try {
            const response = await api.get('/settings/offer-rules');
            return response.data?.data || {
                min_offer_percentage: 60,
                min_offer_tooltip_text:
                    'Offers lower than 60% of the asking price are not possible, to reflect items true value.'
            };
        } catch (error) {
            console.error('Get offer rules error:', error);
            return {
                min_offer_percentage: 60,
                min_offer_tooltip_text:
                    'Offers lower than 60% of the asking price are not possible, to reflect items true value.'
            };
        }
    }
};

export default settingsService;

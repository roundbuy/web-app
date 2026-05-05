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
            const response = await api.get('/user/preferences');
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
            const response = await api.put('/user/preferences', preferences);
            return response.data;
        } catch (error) {
            console.error('Update preferences error:', error);
            throw error;
        }
    }
};

export default settingsService;

import api from './api';

const userService = {
    getUserProfile: async () => {
        try {
            const response = await api.get('/user/profile');
            return response.data;
        } catch (error) {
            console.error('Get user profile error:', error);
            throw error;
        }
    },

    updateUserProfile: async (data) => {
        try {
            const response = await api.put('/user/profile', data);
            return response.data;
        } catch (error) {
            console.error('Update user profile error:', error);
            throw error;
        }
    },

    updateProfileImage: async (formData) => {
        try {
            const response = await api.post('/user/profile-image', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            return response.data;
        } catch (error) {
            console.error('Update profile image error:', error);
            throw error;
        }
    },

    checkUsername: async (username) => {
        try {
            const response = await api.post('/user/check-username', { username });
            return response.data;
        } catch (error) {
            console.error('Check username error:', error);
            throw error;
        }
    },

    updateUsername: async (username) => {
        try {
            const response = await api.put('/user/username', { username });
            return response.data;
        } catch (error) {
            console.error('Update username error:', error);
            throw error;
        }
    },

    changePassword: async (data) => {
        try {
            const response = await api.post('/user/password', data);
            return response.data;
        } catch (error) {
            console.error('Change password error:', error);
            throw error;
        }
    },
    
    getUserMetrics: async () => {
        try {
            const response = await api.get('/user/metrics');
            return response.data;
        } catch (error) {
            console.error('Get user metrics error:', error);
            throw error;
        }
    },

    detectCountry: async () => {
        try {
            const response = await api.get('/user/detect-country');
            return response.data;
        } catch (error) {
            console.error('Detect country error:', error);
            throw error;
        }
    }
};

export default userService;

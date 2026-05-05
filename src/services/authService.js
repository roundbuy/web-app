import api from './api';

const authService = {
    /**
     * Verify email with 4-digit code
     * @param {string} email 
     * @param {string} code 
     */
    verifyEmail: async (email, token) => {
        try {
            const response = await api.post('/auth/verify-email', { email, token });
            return response.data;
        } catch (error) {
            console.error('Verify email error:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Verification failed'
            };
        }
    },

    /**
     * Resend verification code
     * @param {string} email 
     */
    resendVerification: async (email) => {
        try {
            const response = await api.post('/auth/resend-verification', { email });
            return response.data;
        } catch (error) {
            console.error('Resend verification error:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to resend code'
            };
        }
    }
};

export default authService;

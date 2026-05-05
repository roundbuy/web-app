import api from './api';

const kycService = {
    getKYCStatus: async () => {
        try {
            const response = await api.get('/mobile-app/user/kyc/status');
            return response.data;
        } catch (error) {
            console.error('Get KYC status error:', error);
            throw error;
        }
    },

    submitKYC: async (formData) => {
        try {
            const response = await api.post('/mobile-app/user/kyc/submit', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            return response.data;
        } catch (error) {
            console.error('Submit KYC error:', error);
            throw error;
        }
    }
};

export default kycService;

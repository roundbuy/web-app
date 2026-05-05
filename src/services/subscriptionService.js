import api from './api';

const subscriptionService = {
    getSubscriptionPlans: async (currency = 'GBP', lang = 'en') => {
        const response = await api.get('/subscription/plans', { params: { currency, lang } });
        return response.data;
    },

    getCurrentSubscription: async () => {
        const response = await api.get('/subscription/current');
        return response.data;
    },

    activateFreePlan: async (email) => {
        const response = await api.post('/subscription/activate-free', { email });
        return response.data;
    },

    createPaymentIntent: async (plan_id, currency_code) => {
        const response = await api.post('/subscription/create-payment-intent', { plan_id, currency_code });
        return response.data;
    },

    purchasePlan: async (purchaseData) => {
        const response = await api.post('/subscription/purchase', purchaseData);
        return response.data;
    },

    getStripeConfig: async () => {
        const response = await api.get('/subscription/stripe-config');
        return response.data;
    }
};

export default subscriptionService;

import api from './api';

const rewardsService = {
    // Get all reward categories
    getRewards: async () => {
        const response = await api.get('/rewards');
        return response.data;
    },

    // Get referral code and referral list
    getReferrals: async () => {
        const response = await api.get('/rewards/referrals');
        return response.data;
    },

    // Get user's current level status and points
    getLevelStatus: async () => {
        const response = await api.get('/rewards/level-status');
        return response.data;
    },

    // Get rewards organised by level (beginner/advanced/exclusive)
    getLevelRewards: async () => {
        const response = await api.get('/rewards/level-rewards');
        return response.data;
    },

    // Redeem a level reward for a given product (advertisement)
    redeemLevelReward: async (rewardId, productId) => {
        const response = await api.post('/rewards/redeem-level-reward', { rewardId, productId });
        return response.data;
    },
    
    // Get lottery info (jackpot, winners)
    getLotteryInfo: async () => {
        const response = await api.get('/rewards/lottery-info');
        return response.data;
    },

    // Get popular searches for rewards
    getPopularSearches: async () => {
        const response = await api.get('/rewards/popular-searches');
        return response.data;
    },
};

export default rewardsService;

import api from './api';

/**
 * Quick Checkout Service
 * Powers the 1-click buy flow
 */
const quickCheckoutService = {

  /**
   * Get fee breakdown + default payment method for the buy overlay
   */
  getQuickConfig: async (advertisementId) => {
    if (!advertisementId) {
      throw new Error('advertisementId is required for quick checkout');
    }
    const response = await api.get(`/quick-checkout/config/${advertisementId}`);
    return response.data;
  },


  /**
   * Execute 1-click purchase
   * @param {number} advertisementId
   * @param {string} deliveryOption  'pickup' | 'ship' | 'courier'
   */
  quickBuy: async (advertisementId, deliveryOption = 'pickup') => {
    const response = await api.post('/quick-checkout/buy', { advertisementId, deliveryOption });
    return response.data;
  },

  /**
   * Cancel a quick order within the grace window
   * @param {number} orderId
   * @param {string} reason
   */
  cancelOrder: async (orderId, reason = 'changed_mind', reasonDetail = '') => {
    const response = await api.post(`/quick-checkout/cancel/${orderId}`, {
      reason,
      reason_detail: reasonDetail,
    });
    return response.data;
  },

  /**
   * List all saved payment methods
   */
  getPaymentMethods: async () => {
    const response = await api.get('/quick-checkout/payment-methods');
    return response.data;
  },

  /**
   * Set a payment method as the default
   */
  setDefaultPaymentMethod: async (id) => {
    const response = await api.put(`/quick-checkout/payment-methods/${id}/default`);
    return response.data;
  },

  /**
   * Remove a saved payment method
   */
  deletePaymentMethod: async (id) => {
    const response = await api.delete(`/quick-checkout/payment-methods/${id}`);
    return response.data;
  },

  /**
   * Save a payment method
   */
  savePaymentMethod: async (payload) => {
    const response = await api.post('/quick-checkout/payment-methods', payload);
    return response.data;
  },
};

export default quickCheckoutService;

import api from './api';

/**
 * Support Service for Web App
 * Handles all support-related API calls for My Support
 */

const supportService = {
  /**
   * Create a new support ticket
   */
  async createTicket(ticketData) {
    const response = await api.post('/support/tickets', ticketData);
    return response.data;
  },

  /**
   * Get user's support tickets
   */
  async getUserTickets(filters = {}) {
    const response = await api.get('/support/tickets', { params: filters });
    return response.data;
  },

  /**
   * Get ticket by ID
   */
  async getTicketById(ticketId) {
    const response = await api.get(`/support/tickets/${ticketId}`);
    return response.data;
  },

  /**
   * Add message to ticket
   */
  async addTicketMessage(ticketId, message) {
    const response = await api.post(`/support/tickets/${ticketId}/messages`, { message });
    return response.data;
  },

  /**
   * Get user's deleted ads
   */
  async getDeletedAds(filters = {}) {
    const response = await api.get('/support/deleted-ads', { params: filters });
    return response.data;
  },

  /**
   * Get ad appeals
   */
  async getAdAppeals(filters = {}) {
    const response = await api.get('/support/appeals', { params: filters });
    return response.data;
  },

  /**
   * Get all support items (for "All" tab)
   */
  async getAllSupport(filters = {}) {
    const response = await api.get('/support/all', { params: filters });
    return response.data;
  },

  /**
   * Create appeal for deleted ad
   */
  async createAppeal(deletedAdId, appealReason) {
    const response = await api.post(`/support/deleted-ads/${deletedAdId}/appeal`, {
      appeal_reason: appealReason
    });
    return response.data;
  },

  /**
   * Get support ticket by ID
   */
  async getSupportTicketById(ticketId) {
    const response = await api.get(`/support/tickets/${ticketId}`);
    return response.data;
  },

  /**
   * Format ticket status for display
   */
  formatTicketStatus(status) {
    const statuses = {
      open: 'Open',
      in_progress: 'In Progress',
      resolved: 'Resolved',
      closed: 'Closed'
    };
    return statuses[status] || status;
  }
};

export default supportService;

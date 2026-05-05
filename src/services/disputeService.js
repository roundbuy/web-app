import api from './api';

/**
 * Dispute Service for Web App
 * Handles all dispute-related API calls for the Resolution Center
 */

class DisputeService {
  /**
   * Create a new dispute
   */
  async createDispute(disputeData) {
    const response = await api.post('/disputes', disputeData);
    return response.data;
  }

  /**
   * Get user's disputes
   */
  async getUserDisputes(filters = {}) {
    const response = await api.get('/disputes', { params: filters });
    return response.data;
  }

  /**
   * Get dispute by ID
   */
  async getDisputeById(disputeId) {
    const response = await api.get(`/disputes/${disputeId}`);
    return response.data;
  }

  /**
   * Get dispute by number
   */
  async getDisputeByNumber(disputeNumber) {
    const response = await api.get(`/disputes/number/${disputeNumber}`);
    return response.data;
  }

  /**
   * Add message to dispute
   */
  async addDisputeMessage(disputeId, message, messageType = 'text') {
    const response = await api.post(`/disputes/${disputeId}/messages`, {
      message,
      message_type: messageType
    });
    return response.data;
  }

  /**
   * Get dispute messages
   */
  async getDisputeMessages(disputeId) {
    const response = await api.get(`/disputes/${disputeId}/messages`);
    return response.data;
  }

  /**
   * Upload dispute evidence
   */
  async uploadEvidence(disputeId, file, description = '') {
    const formData = new FormData();
    formData.append('file', file);
    if (description) {
      formData.append('description', description);
    }

    const response = await api.post(
      `/disputes/${disputeId}/evidence`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      }
    );
    return response.data;
  }

  /**
   * Get dispute evidence
   */
  async getDisputeEvidence(disputeId) {
    const response = await api.get(`/disputes/${disputeId}/evidence`);
    return response.data;
  }

  /**
   * Send seller's response to dispute
   */
  async sendSellerResponse(disputeId, responseData) {
    const response = await api.post(`/disputes/${disputeId}/respond`, responseData);
    return response.data;
  }

  /**
   * Submit per-user resolution decision
   */
  async submitNegotiationDecision(disputeId, decision) {
    const response = await api.post(`/disputes/${disputeId}/submit-negotiation-decision`, { decision });
    return response.data;
  }

  /**
   * Submit a negotiation suggestion for a dispute
   */
  async submitDisputeNegotiationSuggestion(disputeId, suggestion) {
    const response = await api.post(`/disputes/${disputeId}/suggestions`, { suggestion });
    return response.data;
  }

  /**
   * Update dispute status
   */
  async updateDisputeStatus(disputeId, status) {
    const response = await api.patch(`/disputes/${disputeId}/status`, { status });
    return response.data;
  }

  /**
   * Get all resolution items (for consolidated inbox)
   */
  async getAllResolution(filters = {}) {
    const response = await api.get('/resolution-inbox', { params: filters });
    return response.data;
  }

  /**
   * Get exchanges
   */
  async getExchanges(filters = {}) {
    const response = await api.get('/resolution/exchanges', { params: filters });
    return response.data;
  }

  /**
   * Get issues (alias)
   */
  async getIssues(filters = {}) {
    const response = await api.get('/resolution/issues', { params: filters });
    return response.data;
  }

  /**
   * Get ended cases
   */
  async getEndedCases(filters = {}) {
    const response = await api.get('/resolution/ended', { params: filters });
    return response.data;
  }

  // ==========================================
  // ISSUE METHODS
  // ==========================================

  /**
   * Create a new issue
   */
  async createIssue(issueData) {
    const response = await api.post('/issues', issueData);
    return response.data;
  }

  /**
   * Get user's issues
   */
  async getUserIssues(filters = {}) {
    const response = await api.get('/issues', { params: filters });
    return response.data;
  }

  /**
   * Get issue by ID
   */
  async getIssueById(issueId) {
    const response = await api.get(`/issues/${issueId}`);
    return response.data;
  }

  /**
   * Respond to issue (seller)
   */
  async respondToIssue(issueId, responseData) {
    const response = await api.post(`/issues/${issueId}/respond`, responseData);
    return response.data;
  }

  /**
   * Close issue (buyer)
   */
  async closeIssue(issueId) {
    const response = await api.post(`/issues/${issueId}/close`);
    return response.data;
  }

  /**
   * Get issue messages
   */
  async getIssueMessages(issueId) {
    const response = await api.get(`/issues/${issueId}/messages`);
    return response.data;
  }

  /**
   * Add message to issue
   */
  async addIssueMessage(issueId, message) {
    const response = await api.post(`/issues/${issueId}/messages`, { message });
    return response.data;
  }

  /**
   * Submit a negotiation suggestion for issue
   */
  async submitIssueNegotiationSuggestion(issueId, suggestion) {
    const response = await api.post(`/issues/${issueId}/negotiate/suggestion`, { suggestion });
    return response.data;
  }

  /**
   * Submit a negotiation decision for issue
   */
  async submitIssueNegotiationDecision(issueId, decision) {
    const response = await api.post(`/issues/${issueId}/negotiate/decision`, { decision });
    return response.data;
  }

  /**
   * Escalate issue to dispute
   */
  async escalateIssueToDispute(issueId) {
    const response = await api.post(`/issues/${issueId}/escalate`);
    return response.data;
  }
}

export default new DisputeService();

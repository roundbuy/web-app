import api from './api';

/**
 * Claim Service for Web App
 * Handles all claim-related API calls for the Resolution Center
 */

class ClaimService {
    /**
     * Create new claim from dispute
     */
    async createClaim(disputeId, claimData) {
        const response = await api.post('/claims', {
            dispute_id: disputeId,
            claim_reason: claimData.claim_reason,
            additional_evidence: claimData.additional_evidence,
            priority: claimData.priority || 'medium'
        });
        return response.data;
    }

    /**
     * Get user's claims
     */
    async getClaims(filters = {}) {
        const response = await api.get('/claims', { params: filters });
        return response.data;
    }

    /**
     * Get claim by ID
     */
    async getClaimById(claimId) {
        const response = await api.get(`/claims/${claimId}`);
        return response.data;
    }

    /**
     * Add message to claim
     */
    async addClaimMessage(claimId, message) {
        const response = await api.post(`/claims/${claimId}/messages`, { message });
        return response.data;
    }

    /**
     * Get claim messages
     */
    async getClaimMessages(claimId) {
        const response = await api.get(`/claims/${claimId}/messages`);
        return response.data;
    }

    /**
     * Upload claim evidence
     */
    async uploadEvidence(claimId, file, description = '') {
        const formData = new FormData();
        formData.append('file', file);
        if (description) {
            formData.append('description', description);
        }

        const response = await api.post(`/claims/${claimId}/evidence`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    }

    /**
     * Get claim evidence
     */
    async getClaimEvidence(claimId) {
        const response = await api.get(`/claims/${claimId}/evidence`);
        return response.data;
    }

    /**
     * Close claim
     */
    async closeClaim(claimId) {
        const response = await api.put(`/claims/${claimId}/close`);
        return response.data;
    }

    /**
     * Update claim with seller's response
     */
    async updateClaimSellerResponse(claimId, response, decision) {
        const res = await api.post(`/claims/${claimId}/seller-response`, {
            response,
            decision
        });
        return res.data;
    }

    /**
     * Submit per-user negotiation decision
     */
    async submitNegotiationDecision(claimId, decision) {
        const res = await api.post(`/claims/${claimId}/submit-negotiation-decision`, {
            decision
        });
        return res.data;
    }

    /**
     * Submit negotiation suggestion
     */
    async submitNegotiationSuggestion(claimId, suggestion) {
        const res = await api.post(`/claims/${claimId}/submit-negotiation-suggestion`, {
            suggestion
        });
        return res.data;
    }
}

export default new ClaimService();

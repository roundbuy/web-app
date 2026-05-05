import api from './api';

/**
 * FAQ Service for Web App
 * Handles all FAQ and Help Center related API calls
 */

const faqService = {
    /**
     * Get all FAQ categories with counts
     */
    async getCategories() {
        try {
            const response = await api.get('/faqs/categories');
            return response.data;
        } catch (error) {
            console.error('Error fetching FAQ categories:', error);
            throw error;
        }
    },

    /**
     * Get all FAQs for a specific category
     * @param {string|number} categoryId 
     */
    async getFaqsByCategory(categoryId) {
        try {
            const response = await api.get(`/faqs/category/${categoryId}`);
            return response.data;
        } catch (error) {
            console.error(`Error fetching FAQs for category ${categoryId}:`, error);
            throw error;
        }
    },

    /**
     * Search FAQs by question or answer
     * @param {string} query 
     */
    async searchFaqs(query) {
        try {
            const response = await api.get('/faqs/search', { params: { q: query } });
            return response.data;
        } catch (error) {
            console.error(`Error searching FAQs for "${query}":`, error);
            throw error;
        }
    },

    /**
     * Get single FAQ by ID
     */
    async getFaqById(id) {
        try {
            const response = await api.get(`/faqs/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Error fetching FAQ ${id}:`, error);
            throw error;
        }
    },

    /**
     * Get all active FAQs grouped by category
     */
    async getActiveFaqs(params = {}) {
        try {
            const response = await api.get('/faqs', { params });
            return response.data;
        } catch (error) {
            console.error('Error fetching active FAQs:', error);
            throw error;
        }
    }
};

export default faqService;

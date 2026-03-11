import api from './api';

/**
 * Advertisement Service for Web App
 * Mirrors the mobile app's advertisementService.js logic and endpoints
 */

/**
 * Get advertisement filter options
 * @returns {Promise<Object>} Filter options (categories, activities, conditions, etc.)
 */
export const getFilters = async () => {
    try {
        const response = await api.get('/advertisements/filters');
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Browse/search advertisements
 * @param {Object} filters - Search filters
 * @returns {Promise<Object>} List of advertisements with pagination and sections
 */
export const browseAdvertisements = async (filters = {}) => {
    try {
        const response = await api.get('/advertisements/browse', { params: filters });
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Get user's saved locations
 * @returns {Promise<Object>} List of user locations
 */
export const getUserLocations = async () => {
    try {
        const response = await api.get('/advertisements/locations');
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Get advertisement details
 * @param {number} id - Advertisement ID
 * @returns {Promise<Object>} Advertisement details
 */
export const getAdvertisementDetails = async (id) => {
    try {
        const response = await api.get(`/advertisements/view/${id}`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const getMyAdvertisement = async (id) => {
    try {
        const response = await api.get(`/advertisements/${id}`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const updateAdvertisement = async (id, updateData) => {
    try {
        const response = await api.put(`/advertisements/${id}`, updateData);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const uploadImages = async (files) => {
    try {
        const formData = new FormData();
        Array.from(files).forEach((file) => {
            formData.append('images', file);
        });

        const response = await api.post('/upload/images', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        throw error;
    }
};

export default {
    getFilters,
    browseAdvertisements,
    getUserLocations,
    getAdvertisementDetails,
    getMyAdvertisement,
    updateAdvertisement,
    uploadImages,
    getUserLocations,
    getAdvertisementDetails,
};

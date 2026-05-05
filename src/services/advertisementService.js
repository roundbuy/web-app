import api from './api';

/**
 * Advertisement Service for Web App
 * Mirrors the mobile app's advertisementService.js logic and endpoints
 */

/**
 * Get advertisement plans
 * @returns {Promise<Object>} List of advertisement plans
 */
export const getAdvertisementPlans = async () => {
    try {
        const response = await api.get('/advertisements/plans');
        return response.data;
    } catch (error) {
        throw error;
    }
};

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
        const token = localStorage.getItem('token');
        const endpoint = token ? '/advertisements/browse' : '/advertisements/guest/browse';
        const response = await api.get(endpoint, { params: filters });
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Get featured advertisements
 * @param {number} limit - Number of items (default 10)
 * @returns {Promise<Object>} List of featured advertisements
 */
export const getFeaturedAdvertisements = async (limit = 10) => {
    try {
        const response = await api.get('/advertisements/featured', { params: { limit } });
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
        const token = localStorage.getItem('token');
        const endpoint = token ? `/advertisements/view/${id}` : `/advertisements/guest/view/${id}`;
        const response = await api.get(endpoint);
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Create new advertisement
 * @param {Object} adData - Advertisement data
 * @returns {Promise<Object>} Created advertisement
 */
export const createAdvertisement = async (adData) => {
    try {
        const response = await api.post('/advertisements', adData);
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Get user's own advertisements
 * @param {Object} options - Query options (status, page, limit)
 * @returns {Promise<Object>} List of user's advertisements
 */
export const getUserAdvertisements = async (options = {}) => {
    try {
        const response = await api.get('/advertisements', { params: options });
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Get single advertisement (own ad)
 * @param {number} id - Advertisement ID
 * @returns {Promise<Object>} Advertisement details
 */
export const getMyAdvertisement = async (id) => {
    try {
        const response = await api.get(`/advertisements/${id}`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Update advertisement
 * @param {number} id - Advertisement ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} Updated advertisement
 */
export const updateAdvertisement = async (id, updateData) => {
    try {
        const response = await api.put(`/advertisements/${id}`, updateData);
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Delete advertisement
 * @param {number} id - Advertisement ID
 * @returns {Promise<Object>} Deletion confirmation
 */
export const deleteAdvertisement = async (id) => {
    try {
        const response = await api.delete(`/advertisements/${id}`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Create user location
 */
export const createLocation = async (locationData) => {
    try {
        const response = await api.post('/locations', locationData);
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Update user location
 */
export const updateLocation = async (id, locationData) => {
    try {
        const response = await api.put(`/locations/${id}`, locationData);
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Delete user location
 */
export const deleteLocation = async (id) => {
    try {
        const response = await api.delete(`/locations/${id}`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Set location as default
 */
export const setDefaultLocation = async (id) => {
    try {
        const response = await api.patch(`/locations/${id}/set-default`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Upload images for advertisement
 */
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
    getFeaturedAdvertisements,
    getUserLocations,
    getAdvertisementDetails,
    getAdvertisementPlans,
    createAdvertisement,
    getUserAdvertisements,
    getMyAdvertisement,
    updateAdvertisement,
    deleteAdvertisement,
    createLocation,
    updateLocation,
    deleteLocation,
    setDefaultLocation,
    uploadImages,
};

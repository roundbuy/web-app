import api from './api';

/**
 * Location Service for Web App
 * Handles all user location management
 */

/**
 * Get current coordinates using browser geolocation
 */
export const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported by your browser'));
        } else {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                    });
                },
                (error) => {
                    reject(error);
                }
            );
        }
    });
};

/**
 * Get user's saved locations
 */
export const getUserLocations = async () => {
    try {
        const response = await api.get('/advertisements/locations');
        return {
            success: true,
            data: {
                locations: response.data.data?.locations || response.data.data || []
            }
        };
    } catch (error) {
        console.error('Error fetching user locations:', error);
        return {
            success: false,
            message: error.message,
            data: { locations: [] }
        };
    }
};

/**
 * Create a new user location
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
 * Update a user location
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
 * Delete a user location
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
 * Format Google Maps address component
 */
export const formatMapAddress = (addressComponents) => {
    // Helper to format address from Google Maps API if needed
    return addressComponents;
};

export default {
    getUserLocations,
    createLocation,
    updateLocation,
    deleteLocation,
    setDefaultLocation,
    getCurrentLocation,
};

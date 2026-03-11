import api from './api';

/**
 * Location Service
 * Handles all location-related API calls and browser geolocation
 */

/**
 * Get user's saved locations
 * @returns {Promise<Object>} Response with user locations
 */
export const getUserLocations = async () => {
    try {
        const response = await api.get('/user/locations');
        return {
            success: true,
            data: response.data.data || []
        };
    } catch (error) {
        console.error('Error fetching user locations:', error);
        return {
            success: false,
            error: error.message,
            data: []
        };
    }
};

/**
 * Get current browser geolocation
 * @returns {Promise<Object>} Current location coordinates
 */
export const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported by your browser'));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy
                });
            },
            (error) => {
                let errorMessage = 'Unable to retrieve your location';
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = 'Location permission denied';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = 'Location information unavailable';
                        break;
                    case error.TIMEOUT:
                        errorMessage = 'Location request timed out';
                        break;
                }
                reject(new Error(errorMessage));
            },
            {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0
            }
        );
    });
};

/**
 * Watch user's location for continuous updates
 * @param {Function} callback - Called with new position
 * @returns {number} Watch ID to clear later
 */
export const watchLocation = (callback) => {
    if (!navigator.geolocation) {
        console.error('Geolocation is not supported');
        return null;
    }

    return navigator.geolocation.watchPosition(
        (position) => {
            callback({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy
            });
        },
        (error) => {
            console.error('Error watching location:', error);
        },
        {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0
        }
    );
};

/**
 * Clear location watch
 * @param {number} watchId - Watch ID from watchLocation
 */
export const clearLocationWatch = (watchId) => {
    if (watchId && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
    }
};

/**
 * Calculate distance between two coordinates (Haversine formula)
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lon1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lon2 - Longitude of point 2
 * @returns {number} Distance in kilometers
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

/**
 * Format distance for display
 * @param {number} distanceKm - Distance in kilometers
 * @param {string} unit - 'km' or 'miles'
 * @returns {string} Formatted distance string
 */
export const formatDistance = (distanceKm, unit = 'km') => {
    if (unit === 'miles') {
        const miles = distanceKm * 0.621371;
        return miles < 1
            ? `${Math.round(miles * 5280)} ft`
            : `${miles.toFixed(1)} mi`;
    }

    return distanceKm < 1
        ? `${Math.round(distanceKm * 1000)} m`
        : `${distanceKm.toFixed(1)} km`;
};

export default {
    getUserLocations,
    getCurrentLocation,
    watchLocation,
    clearLocationWatch,
    calculateDistance,
    formatDistance
};

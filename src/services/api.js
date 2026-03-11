import axios from 'axios';

// Create axios instance with base URL
// Uses the direct URL from .env (e.g., http://localhost:5001) in production or local environments.
const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/v1/mobile-app`,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const STORAGE_KEYS = {
    ACCESS_TOKEN: 'token',
    REFRESH_TOKEN: 'refresh_token',
    USER_DATA: 'user'
};

// Request interceptor for adding auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Log request in development
        if (import.meta.env.DEV) {
            console.log(`🚀 API Request: ${config.method.toUpperCase()} ${config.url}`);
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for handling errors & token refresh
api.interceptors.response.use(
    (response) => {
        // Log response in development
        if (import.meta.env.DEV) {
            console.log(`✅ API Response: ${response.config.url}`, response.status);
        }
        return response;
    },
    async (error) => {
        const originalRequest = error.config;

        // Handle network errors
        if (!error.response) {
            console.error('Network error - no response received.', error);
            return Promise.reject({
                success: false,
                message: 'Network error. Please check your internet connection.',
            });
        }

        const status = error.response.status;
        const errorData = error.response.data;

        // Handle 401 Unauthorized
        if (status === 401) {
            const isLoginRequest = originalRequest.url?.includes('/auth/login');
            const isRefreshRequest = originalRequest.url?.includes('/auth/refresh-token');

            if (isLoginRequest) {
                return Promise.reject({
                    success: false,
                    message: errorData.message || 'Invalid email or password',
                    ...errorData,
                });
            }

            if (isRefreshRequest) {
                localStorage.clear();
                window.location.href = '/login';
                return Promise.reject({
                    success: false,
                    message: 'Session expired. Please login again.',
                });
            }

            // Attempt to refresh token
            if (!originalRequest._retry) {
                originalRequest._retry = true;

                try {
                    const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);

                    if (!refreshToken) {
                        localStorage.clear();
                        window.location.href = '/login';
                        return Promise.reject({
                            success: false,
                            message: 'Session expired. Please login again.',
                        });
                    }

                    const refreshResponse = await api.post('/auth/refresh-token', {
                        refresh_token: refreshToken
                    });

                    if (refreshResponse.data.success) {
                        const { access_token, refresh_token: newRefreshToken } = refreshResponse.data.data;

                        // Save new tokens
                        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, access_token);
                        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);

                        // Retry original request
                        originalRequest.headers.Authorization = `Bearer ${access_token}`;
                        return api(originalRequest);
                    } else {
                        localStorage.clear();
                        window.location.href = '/login';
                        return Promise.reject(new Error('Session expired'));
                    }
                } catch (refreshError) {
                    localStorage.clear();
                    window.location.href = '/login';
                    return Promise.reject(refreshError);
                }
            }
        }

        return Promise.reject({
            success: false,
            message: errorData?.message || 'An error occurred',
            ...errorData,
        });
    }
);

export default api;

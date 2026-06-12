import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import authService from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            console.log('🔐 AuthContext: Initializing auth...', { hasToken: !!token });

            // Load user from localStorage if token exists
            const storedUser = localStorage.getItem('user');
            if (token && storedUser) {
                console.log('📦 AuthContext: Loading user from localStorage');
                try {
                    const userData = JSON.parse(storedUser);
                    setUser(userData);
                    console.log('✅ AuthContext: User loaded from storage:', userData);
                } catch (e) {
                    console.error('❌ AuthContext: Failed to parse stored user');
                    logout();
                }
            } else if (token && !storedUser) {
                console.warn('⚠️ AuthContext: Token exists but no user data in localStorage');
                logout();
            } else {
                console.log('ℹ️ AuthContext: No token found, user not authenticated');
            }

            setLoading(false);
            console.log('✅ AuthContext: Initialization complete');
        };

        initAuth();
    }, [token]);

    const login = async (email, password) => {
        try {
            const response = await api.post('/auth/login', { email, password });

            // Backend returns: { success: true, data: { user: {...}, access_token: '...', refresh_token: '...' } }
            const { access_token, refresh_token, user } = response.data.data;

            // Store access_token as 'token' for consistency with the rest of the app
            localStorage.setItem('token', access_token);
            localStorage.setItem('refresh_token', refresh_token);
            localStorage.setItem('user', JSON.stringify(user));

            setToken(access_token);
            setUser(user);
            return { success: true };
        } catch (error) {
            console.error("Login failed", error);
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed'
            };
        }
    };

    const googleLogin = async (idToken, email) => {
        try {
            const response = await api.post('/auth/google-login', { id_token: idToken, email });
            const { access_token, refresh_token, user } = response.data.data;

            localStorage.setItem('token', access_token);
            localStorage.setItem('refresh_token', refresh_token);
            localStorage.setItem('user', JSON.stringify(user));

            setToken(access_token);
            setUser(user);
            return { success: true };
        } catch (error) {
            console.error("Google login failed", error);
            return {
                success: false,
                message: error.response?.data?.message || 'Google login failed'
            };
        }
    };

    const appleLogin = async (idToken, userData) => {
        try {
            const response = await api.post('/auth/apple-login', { 
                id_token: idToken,
                user: userData 
            });
            const { access_token, refresh_token, user } = response.data.data;

            localStorage.setItem('token', access_token);
            localStorage.setItem('refresh_token', refresh_token);
            localStorage.setItem('user', JSON.stringify(user));

            setToken(access_token);
            setUser(user);
            return { success: true };
        } catch (error) {
            console.error("Apple login failed", error);
            return {
                success: false,
                message: error.response?.data?.message || 'Apple login failed'
            };
        }
    };

    const register = async (userData) => {
        try {
            const response = await api.post('/auth/register', userData);
            // Ensure registration response structure matches backend
            return { success: true, data: response.data };
        } catch (error) {
            console.error("Registration failed", error);
            return {
                success: false,
                message: error.response?.data?.message || 'Registration failed'
            };
        }
    };

    const setAuthData = (data) => {
        const { access_token, refresh_token, user } = data;
        
        localStorage.setItem('token', access_token);
        localStorage.setItem('refresh_token', refresh_token);
        localStorage.setItem('user', JSON.stringify(user));

        setToken(access_token);
        setUser(user);
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
    };

    const verifyEmail = async (email, token) => {
        return await authService.verifyEmail(email, token);
    };

    const value = {
        user,
        token,
        loading,
        login,
        googleLogin,
        appleLogin,
        register,
        verifyEmail,
        setAuthData,
        logout,
        isAuthenticated: !!user
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

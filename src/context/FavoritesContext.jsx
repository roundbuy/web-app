import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import favoritesService from '../services/favoritesService';

const FavoritesContext = createContext();

export const useFavorites = () => {
    const context = useContext(FavoritesContext);
    if (!context) {
        throw new Error('useFavorites must be used within a FavoritesProvider');
    }
    return context;
};

export const FavoritesProvider = ({ children }) => {
    const { isAuthenticated, user } = useAuth();
    const [favorites, setFavorites] = useState(new Set());
    const [loading, setLoading] = useState(false);

    const fetchFavorites = useCallback(async () => {
        if (!isAuthenticated) {
            console.log('FavoritesContext: Not authenticated, clearing favorites');
            setFavorites(new Set());
            return;
        }

        try {
            setLoading(true);
            const response = await favoritesService.getUserFavorites({ limit: 1000 });
            console.log('FavoritesContext: fetched favorites raw:', response);
            if (response.success && response.data.favorites) {
                // Ensure IDs are consistently Numbers
                const favSet = new Set(response.data.favorites.map(f => Number(f.id)));
                console.log('FavoritesContext: Successfully synced favorites (IDs):', Array.from(favSet));
                setFavorites(favSet);
            }
        } catch (error) {
            console.error('FavoritesContext: Error fetching favorites:', error);
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        fetchFavorites();
    }, [fetchFavorites]);

    const isFavorite = (productId) => {
        if (!productId) return false;
        const exists = favorites.has(Number(productId));
        return exists;
    };

    const toggleFavorite = async (productId) => {
        if (!isAuthenticated) {
            console.warn('FavoritesContext: Attempted to toggle without authentication');
            return false;
        }

        const id = Number(productId);
        const isCurrentlyFavorite = favorites.has(id);
        console.log(`FavoritesContext: Toggling product ${id}. Current state: ${isCurrentlyFavorite}`);

        // Optimistic update
        setFavorites(prev => {
            const next = new Set(prev);
            if (isCurrentlyFavorite) next.delete(id);
            else next.add(id);
            return next;
        });

        try {
            if (isCurrentlyFavorite) {
                await favoritesService.removeFromFavorites(id);
            } else {
                await favoritesService.addToFavorites(id);
            }
            return true;
        } catch (error) {
            console.error('Error toggling favorite:', error);
            // Rollback
            setFavorites(prev => {
                const next = new Set(prev);
                if (isCurrentlyFavorite) next.add(id);
                else next.delete(id);
                return next;
            });
            return false;
        }
    };

    return (
        <FavoritesContext.Provider value={{ favorites, isFavorite, toggleFavorite, refreshFavorites: fetchFavorites, loading }}>
            {children}
        </FavoritesContext.Provider>
    );
};

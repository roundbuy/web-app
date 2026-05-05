import React, { useState, useEffect } from 'react';
import { Heart, MapPin, Tag, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import favoritesService from '../../../services/favoritesService';
import './Favourites.css';

const API_URL = import.meta.env.VITE_API_URL || '';

const getImageUrl = (images) => {
    try {
        const parsed = typeof images === 'string' ? JSON.parse(images) : images;
        if (Array.isArray(parsed) && parsed.length > 0) {
            const first = parsed[0];
            const url = typeof first === 'object' ? (first.url || first.uri || first.path) : first;
            if (url && url.startsWith('http')) return url;
            if (url) return `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
        }
    } catch { }
    return null;
};

const Favourites = () => {
    const navigate = useNavigate();
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchFavorites();
    }, []);

    const fetchFavorites = async () => {
        try {
            setLoading(true);
            const res = await favoritesService.getUserFavorites({ page: 1, limit: 50 });
            if (res.success && res.data) {
                setFavorites(res.data.favorites || []);
            }
        } catch (e) {
            console.error('Failed to fetch favorites', e);
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = async (advertisementId) => {
        if (!window.confirm('Remove this item from your favourites?')) return;
        try {
            const res = await favoritesService.removeFromFavorites(advertisementId);
            if (res.success) {
                setFavorites(prev => prev.filter(f => f.advertisement_id !== advertisementId));
            }
        } catch (e) {
            console.error('Failed to remove favorite', e);
        }
    };

    if (loading) {
        return (
            <div className="fav-loading">
                <Loader2 size={32} className="spin" />
                <p>Loading favourites...</p>
            </div>
        );
    }

    if (favorites.length === 0) {
        return (
            <div className="fav-empty">
                <Heart size={64} color="#d1d5db" strokeWidth={1} />
                <h3>No favourites yet</h3>
                <p>Items you favourite will appear here.</p>
                <button className="fav-browse-btn" onClick={() => navigate('/')}>
                    Browse items
                </button>
            </div>
        );
    }

    return (
        <div className="fav-container">
            <h3 className="fav-section-title">My Favourites ({favorites.length})</h3>
            <div className="fav-grid">
                {favorites.map((fav) => {
                    const ad = fav.advertisement || fav;
                    const imageUrl = getImageUrl(ad.images);
                    return (
                        <div key={fav.advertisement_id || ad.id} className="fav-card">
                            <div
                                className="fav-card-img-wrap"
                                onClick={() => navigate(`/product/${fav.advertisement_id || ad.id}`)}
                            >
                                {imageUrl ? (
                                    <img src={imageUrl} alt={ad.title} className="fav-card-img" />
                                ) : (
                                    <div className="fav-card-img-placeholder">
                                        <Tag size={32} color="#d1d5db" />
                                    </div>
                                )}
                            </div>
                            <div className="fav-card-body">
                                <button
                                    className="fav-heart-btn"
                                    onClick={() => handleRemove(fav.advertisement_id || ad.id)}
                                    title="Remove from favourites"
                                >
                                    <Heart size={30} fill="#ef4444" color="#ef4444" />
                                </button>
                                <p className="fav-card-title" onClick={() => navigate(`/product/${fav.advertisement_id || ad.id}`)}>
                                    {ad.title || 'Untitled'}
                                </p>
                                <p className="fav-card-price">£{parseFloat(ad.price || 0).toFixed(2)}</p>
                                {ad.category_name && (
                                    <span className="fav-card-cat">{ad.category_name}</span>
                                )}
                                {ad.city && (
                                    <p className="fav-card-loc">
                                        <MapPin size={12} /> {ad.city}
                                    </p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Favourites;

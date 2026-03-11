import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import './PromotionsGrid.css';

const PromotionsGrid = ({ promotions, onProductPress }) => {
    const [favorites, setFavorites] = useState(new Set());

    if (!promotions || promotions.length === 0) {
        return null;
    }

    const toggleFavorite = (e, id) => {
        e.stopPropagation();
        setFavorites(prev => {
            const newFavs = new Set(prev);
            if (newFavs.has(id)) newFavs.delete(id);
            else newFavs.add(id);
            return newFavs;
        });
    };

    const getImageUrl = (image) => {
        if (!image) return null;
        if (image.startsWith('http')) return image;
        return `http://localhost:5001${image.startsWith('/') ? '' : '/'}${image}`;
    };

    return (
        <div className="promotions-container">
            <div className="promotions-label">Promotions</div>
            <div className="promotions-divider" />

            <div className="promotions-grid">
                {promotions.map((item) => {
                    let images = [];
                    try {
                        images = typeof item.images === 'string' ? JSON.parse(item.images) : (item.images || []);
                    } catch (e) {
                        images = [];
                    }
                    const imageUrl = getImageUrl(images[0]);
                    const isFavorite = favorites.has(item.id);

                    return (
                        <div
                            key={item.id}
                            className="promotion-card"
                            onClick={() => onProductPress && onProductPress(item)}
                        >
                            <div className="promotion-image-container">
                                {imageUrl ? (
                                    <img src={imageUrl} alt={item.title} className="promotion-image" />
                                ) : (
                                    <div className="promotion-image placeholder-image">
                                        <span>No Image</span>
                                    </div>
                                )}
                                <button
                                    className="favorite-button"
                                    onClick={(e) => toggleFavorite(e, item.id)}
                                >
                                    <Heart
                                        size={20}
                                        fill={isFavorite ? "#e74c3c" : "transparent"}
                                        color={isFavorite ? "#e74c3c" : "#333"}
                                    />
                                </button>
                            </div>

                            <div className="promotion-info">
                                <div className="promotion-title-row">
                                    <h4 className="promotion-title">{item.title}</h4>
                                    <span className="promotion-price">£{parseFloat(item.price).toFixed(2)}</span>
                                </div>
                                <div className="promotion-distance">
                                    Distance: {Math.round((item.distance || 0) * 1000)} m / {Math.round((item.distance || 0) * 20)} min walk
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default PromotionsGrid;

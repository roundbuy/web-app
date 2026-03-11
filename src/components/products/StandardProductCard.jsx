import React, { useState } from 'react';
import { Heart, CheckCircle2 } from 'lucide-react';
import './StandardProductCard.css';

const StandardProductCard = ({ products, onProductPress }) => {
    const [favorites, setFavorites] = useState(new Set());

    if (!products || products.length === 0) {
        return null;
    }

    const toggleFavorite = (e, productId) => {
        e.stopPropagation();
        setFavorites(prev => {
            const newFavorites = new Set(prev);
            if (newFavorites.has(productId)) {
                newFavorites.delete(productId);
            } else {
                newFavorites.add(productId);
            }
            return newFavorites;
        });
    };

    const getImageUrl = (images) => {
        if (typeof images === 'string') {
            try {
                images = JSON.parse(images);
            } catch (e) {
                return null;
            }
        }
        let url = images && images.length > 0 ? images[0] : null;
        if (url && url.startsWith('/')) {
            const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
            url = `${baseUrl}${url}`;
        }
        return url;
    };

    return (
        <div className="standard-section">
            <div className="standard-label-container">
                <span className="standard-label">Standard</span>
            </div>
            <div className="standard-divider" />

            <div className="standard-grid">
                {products.map((product) => {
                    const imageUrl = getImageUrl(product.images);
                    const distance = Math.round((product.distance || 0) * 1000);
                    const time = Math.round((product.distance || 0) * 20);

                    return (
                        <div
                            key={product.id}
                            className="product-card"
                            onClick={() => onProductPress(product)}
                        >
                            <div className="product-image-container">
                                {imageUrl ? (
                                    <img
                                        src={imageUrl}
                                        alt={product.title}
                                        className="product-image"
                                    />
                                ) : (
                                    <div className="product-image-placeholder">
                                        <span>No Image</span>
                                    </div>
                                )}
                                <button
                                    className={`favorite-btn ${favorites.has(product.id) ? 'active' : ''}`}
                                    onClick={(e) => toggleFavorite(e, product.id)}
                                >
                                    <Heart
                                        size={20}
                                        fill={favorites.has(product.id) ? 'white' : 'rgba(0,0,0,0.3)'}
                                        stroke="white"
                                        strokeWidth={2}
                                    />
                                </button>
                            </div>

                            <div className="product-info">
                                <h3 className="product-title" title={product.title}>{product.title}</h3>
                                <div className="product-distance-label">
                                    Distance: {Math.round((product.distance || 0) * 1000)} m / {Math.round((product.distance || 0) * 20)} min walk
                                </div>
                                <div className="product-price-row">
                                    <span className="product-price">£{product.price}</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default StandardProductCard;

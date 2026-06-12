import React from 'react';
import { Heart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFavorites } from '../../context/FavoritesContext';
import { useNavigate } from 'react-router-dom';
import './ProductCard.css';

const ProductCard = ({ product, onPress, showSellerName = false, hoveredProductId, cardRefs, onProductHover, onProductHoverEnd }) => {
    const { isAuthenticated } = useAuth();
    const { isFavorite, toggleFavorite } = useFavorites();
    const navigate = useNavigate();

    const handleFavoriteClick = async (e) => {
        e.stopPropagation();
        const success = await toggleFavorite(product.id);
        if (!success && !isAuthenticated) {
            navigate('/login');
        }
    };

    const getImageUrl = (images) => {
        if (!images) return null;
        let imageList = [];
        try {
            imageList = typeof images === 'string' ? JSON.parse(images) : images;
        } catch (e) {
            imageList = [];
        }

        let url = imageList && imageList.length > 0 ? imageList[0] : null;
        if (url && url.startsWith('/')) {
            const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
            url = `${baseUrl}${url}`;
        }
        return url;
    };

    const imageUrl = getImageUrl(product.images);
    const distanceKm = Number(product.distance || 0);
    const walkTimeMins = Math.round(distanceKm * 10); // 1km = 10 mins walk per user request

    const isHovered = hoveredProductId === product.id;

    return (
        <div
            className={`universal-product-card ${isHovered ? 'map-hovered' : ''}`}
            ref={el => { if (cardRefs && product.id) cardRefs.current[product.id] = el; }}
            onMouseEnter={() => onProductHover && onProductHover(product.id)}
            onMouseLeave={() => onProductHoverEnd && onProductHoverEnd()}
            onClick={() => onPress && onPress(product)}
        >
            <div className="card-image-wrapper">
                {imageUrl ? (
                    <img src={imageUrl} alt={product.title} className="card-image" />
                ) : (
                    <div className="card-image-placeholder">
                        <span>No Image</span>
                    </div>
                )}
                <button
                    className={`card-favorite-btn ${isFavorite(product.id) ? 'active' : ''}`}
                    onClick={handleFavoriteClick}
                >
                    <Heart
                        size={30}
                        fill={isFavorite(product.id) ? "#444" : "transparent"}
                        color={"#444"}
                        strokeWidth={2}
                    />
                </button>
            </div>

            <div className="card-content">
                {showSellerName && (product.seller_name || product.user?.name) && (
                    <div className="card-seller-name">
                        GarageSale {product.seller_name || product.user?.name}
                    </div>
                )}
                <h4 className="card-title" title={product.title}>{product.title}</h4>
                <div className="card-distance-info">
                    Distance: {distanceKm.toFixed(1)} km / {walkTimeMins} min walk
                </div>
                <div className="card-price-row">
                    <span className="card-price">£{parseFloat(product.price || 0).toFixed(2)}</span>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;

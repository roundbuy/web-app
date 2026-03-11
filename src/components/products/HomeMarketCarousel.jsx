import React from 'react';
import './HomeMarketCarousel.css';

const HomeMarketCarousel = ({ homemarketGroup, onProductPress }) => {
    if (!homemarketGroup || !homemarketGroup.users || homemarketGroup.users.length === 0) {
        return null;
    }

    const { users } = homemarketGroup;

    const getImageUrl = (image) => {
        if (!image) return null;
        if (image.startsWith('http')) return image;
        return `http://localhost:5001${image.startsWith('/') ? '' : '/'}${image}`;
    };

    return (
        <div className="homemarket-container">
            <div className="homemarket-header">
                <span className="homemarket-label">HomeMarket</span>
            </div>
            <div className="homemarket-divider" />

            <div className="homemarket-master-scroll">
                <div className="homemarket-users-track">
                    {users.map((user, userIndex) => {
                        const { products, tier, seller_name } = user;
                        if (!products || products.length === 0) return null;

                        return (
                            <div key={`hm-user-${user.seller_id || userIndex}`} className="homemarket-user-column">
                                <div className="homemarket-inner-scroll">
                                    {products.map((product, productIndex) => {
                                        let images = [];
                                        try {
                                            images = typeof product.images === 'string' ? JSON.parse(product.images) : (product.images || []);
                                        } catch (e) {
                                            images = [];
                                        }
                                        const imageUrl = getImageUrl(images[0]);

                                        return (
                                            <div
                                                key={product.id || productIndex}
                                                className="homemarket-product-card"
                                                onClick={() => onProductPress && onProductPress(product, userIndex, productIndex, tier)}
                                            >
                                                <div className="homemarket-shop-name">
                                                    GarageSale {product.seller_name || seller_name}
                                                </div>
                                                <div className="homemarket-image-container">
                                                    {imageUrl ? (
                                                        <img src={imageUrl} alt={product.title} className="homemarket-image" />
                                                    ) : (
                                                        <div className="homemarket-image placeholder-image">
                                                            <span>No Image</span>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="homemarket-info">
                                                    <h4 className="homemarket-title">{product.title}</h4>
                                                    <div className="homemarket-distance">Distance: 0 m / 0 min walk</div>
                                                    <div className="homemarket-price">
                                                        £{parseFloat(product.price || 0).toFixed(2)}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default HomeMarketCarousel;

import React from 'react';
import './ShowcaseCarousel.css';

const ShowcaseCarousel = ({ showcase, onProductPress }) => {
    if (!showcase || !showcase.products || showcase.products.length < 4) {
        return null;
    }

    const { products, seller_name, showcase_group_id } = showcase;

    const getImageUrl = (image) => {
        if (!image) return null;
        if (image.startsWith('http')) return image;
        return `http://localhost:5001${image.startsWith('/') ? '' : '/'}${image}`;
    };

    return (
        <div className="showcase-container">
            <div className="showcase-header">
                <span className="showcase-label">ShowCasing</span>
                {seller_name && <span className="showcase-seller-name">by {seller_name}</span>}
            </div>
            <div className="showcase-divider" />

            <div className="showcase-scroll-container">
                <div className="showcase-carousel-track">
                    {products.map((product, index) => {
                        let images = [];
                        try {
                            images = typeof product.images === 'string' ? JSON.parse(product.images) : (product.images || []);
                        } catch (e) {
                            images = [];
                        }
                        const imageUrl = getImageUrl(images[0]);

                        return (
                            <div
                                key={product.id || index}
                                className="showcase-product-card"
                                onClick={() => onProductPress && onProductPress(product, index, showcase_group_id)}
                            >
                                <div className="showcase-image-container">
                                    {imageUrl ? (
                                        <img src={imageUrl} alt={product.title} className="showcase-image" />
                                    ) : (
                                        <div className="showcase-image showcase-placeholder">
                                            <span>No Image</span>
                                        </div>
                                    )}
                                </div>
                                <div className="showcase-info">
                                    <h4 className="showcase-title">{product.title}</h4>
                                    <div className="showcase-distance">Distance: 0 m / 0 min walk</div>
                                    <div className="showcase-price">
                                        £{parseFloat(product.price || 0).toFixed(2)}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default ShowcaseCarousel;

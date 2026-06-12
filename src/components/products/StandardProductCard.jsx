import React from 'react';
import './StandardProductCard.css';
import ProductCard from './ProductCard';

const StandardProductCard = ({ products, onProductPress, hoveredProductId, cardRefs, onProductHover, onProductHoverEnd }) => {
    return (
        <div className="standard-section">
            <div className="standard-label-container">
                <span className="standard-label">Standard</span>
            </div>
            <div className="standard-divider" />

            <div className="standard-grid">
                {products.map((product) => (
                    <ProductCard 
                        key={product.id} 
                        product={product} 
                        onPress={onProductPress}
                        hoveredProductId={hoveredProductId}
                        cardRefs={cardRefs}
                        onProductHover={onProductHover}
                        onProductHoverEnd={onProductHoverEnd}
                    />
                ))}
            </div>
        </div>
    );
};

export default StandardProductCard;

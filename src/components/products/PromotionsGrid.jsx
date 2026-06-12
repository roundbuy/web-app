import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './PromotionsGrid.css';
import ProductCard from './ProductCard';

const PromotionsGrid = ({ promotions, onProductPress, hoveredProductId, cardRefs, onProductHover, onProductHoverEnd }) => {
    const scrollRef = useRef(null);

    if (!promotions || promotions.length === 0) {
        return null;
    }

    const scroll = (direction) => {
        if (scrollRef.current) {
            const scrollAmount = direction === 'left' ? -400 : 400;
            scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    return (
        <div className="promotions-container">
            <div className="promotions-header">
                <div className="promotions-label">Promotions</div>
                <div className="carousel-nav-buttons">
                    <button className="nav-btn prev" onClick={() => scroll('left')}>
                        <ChevronLeft size={20} />
                    </button>
                    <button className="nav-btn next" onClick={() => scroll('right')}>
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>
            <div className="promotions-divider" />

            <div className="promotions-scroll-container" ref={scrollRef}>
                <div className="promotions-carousel-track">
                    {promotions.map((item) => (
                        <ProductCard 
                            key={item.id} 
                            product={item} 
                            onPress={onProductPress}
                            hoveredProductId={hoveredProductId}
                            cardRefs={cardRefs}
                            onProductHover={onProductHover}
                            onProductHoverEnd={onProductHoverEnd}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default PromotionsGrid;

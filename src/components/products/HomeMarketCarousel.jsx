import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './HomeMarketCarousel.css';
import ProductCard from './ProductCard';

const HomeMarketCarousel = ({ homemarketGroup, onProductPress, hoveredProductId, cardRefs, onProductHover, onProductHoverEnd }) => {
    const scrollRef = useRef(null);

    if (!homemarketGroup || !homemarketGroup.users || homemarketGroup.users.length === 0) {
        return null;
    }

    const { users } = homemarketGroup;

    const scroll = (direction) => {
        if (scrollRef.current) {
            const scrollAmount = direction === 'left' ? -400 : 400;
            scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    return (
        <div className="homemarket-container">
            <div className="homemarket-header">
                <span className="homemarket-label">HomeMarket</span>
                <div className="carousel-nav-buttons">
                    <button className="nav-btn prev" onClick={() => scroll('left')}>
                        <ChevronLeft size={20} />
                    </button>
                    <button className="nav-btn next" onClick={() => scroll('right')}>
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>
            <div className="homemarket-divider" />

            <div className="homemarket-master-scroll" ref={scrollRef}>
                <div className="homemarket-users-track">
                    {users.flatMap((user, userIndex) => 
                        (user.products || []).map((product, productIndex) => (
                            <ProductCard 
                                key={`${user.seller_id}-${product.id || productIndex}`} 
                                product={{...product, seller_name: user.seller_name}} 
                                showSellerName={true}
                                onPress={() => onProductPress && onProductPress(product, userIndex, productIndex, user.tier)}
                                hoveredProductId={hoveredProductId}
                                cardRefs={cardRefs}
                                onProductHover={onProductHover}
                                onProductHoverEnd={onProductHoverEnd}
                            />
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default HomeMarketCarousel;

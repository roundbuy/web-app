import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './ShowcaseCarousel.css';
import ProductCard from './ProductCard';

const ShowcaseCarousel = ({ showcase, onProductPress }) => {
    const scrollRef = useRef(null);

    if (!showcase || !showcase.products || showcase.products.length === 0) {
        return null;
    }

    const { products, seller_name, showcase_group_id } = showcase;

    const scroll = (direction) => {
        if (scrollRef.current) {
            const scrollAmount = direction === 'left' ? -400 : 400;
            scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    return (
        <div className="showcase-container">
            <div className="showcase-header">
                <div className="showcase-title-group">
                    <span className="showcase-label">ShowCasing</span>
                    {seller_name && <span className="showcase-seller-name">by {seller_name}</span>}
                </div>
                <div className="carousel-nav-buttons">
                    <button className="nav-btn prev" onClick={() => scroll('left')}>
                        <ChevronLeft size={20} />
                    </button>
                    <button className="nav-btn next" onClick={() => scroll('right')}>
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>
            <div className="showcase-divider" />

            <div className="showcase-scroll-container" ref={scrollRef}>
                <div className="showcase-carousel-track">
                    {products.map((product, index) => (
                        <ProductCard 
                            key={product.id || index} 
                            product={product} 
                            onPress={() => onProductPress && onProductPress(product, index, showcase_group_id)} 
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ShowcaseCarousel;

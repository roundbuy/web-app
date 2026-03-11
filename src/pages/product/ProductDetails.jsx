import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Heart, ChevronLeft, CheckCircle2, Star } from 'lucide-react';
import advertisementService from '../../services/advertisementService';
import './ProductDetails.css';

const getBadgeConfig = (badge) => {
    const level = badge.level?.toLowerCase();
    const type = badge.type?.toLowerCase();

    if (type === 'membership') {
        switch (level) {
            case 'gold': return { color: '#FFD700', label: 'Gold' };
            case 'green': return { color: '#4CAF50', label: 'Member' };
            case 'orange': return { color: '#FF9800', label: 'Member' };
            default: return { color: '#001C64', label: 'Member' };
        }
    }
    if (type === 'reward') {
        switch (level) {
            case 'lottery': return { color: '#9C27B0', label: 'Lottery' };
            case 'top_search': return { color: '#2196F3', label: 'Top Search' };
            default: return { color: '#001C64', label: 'Reward' };
        }
    }
    switch (level) {
        case 'rise_to_top': return { color: '#FF5722', label: 'Rise Up' };
        case 'top_spot': return { color: '#E91E63', label: 'Top Spot' };
        case 'show_casing': return { color: '#673AB7', label: 'Showcase' };
        case 'targeted': return { color: '#00BCD4', label: 'Targeted' };
        case 'fast_ad': return { color: '#FFC107', label: 'Fast' };
        case 'urgent': return { color: '#FF4500', label: 'Urgent' };
        case 'featured': return { color: '#9370DB', label: 'Featured' };
        default: return { color: '#001C64', label: level?.toUpperCase() || 'Badge' };
    }
};

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isFavorite, setIsFavorite] = useState(false);
    const [activeTab, setActiveTab] = useState('HomeMarket');
    const [garageProducts, setGarageProducts] = useState([]);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                const response = await advertisementService.getAdvertisementDetails(id);
                if (response.success && response.data && response.data.advertisement) {
                    setProduct(response.data.advertisement);
                } else {
                    setError('Product not found');
                }
            } catch (err) {
                console.error('Error fetching product details:', err);
                setError('Failed to load product details');
            } finally {
                setLoading(false);
            }
        };

        const fetchGarage = async () => {
            try {
                // Emulating dynamic garage fetch for activeTab HomeMarket / Showcasing
                const res = await advertisementService.browseAdvertisements({ page: 1, limit: 4 });
                if (res.success && res.data) {
                    setGarageProducts(res.data.advertisements || []);
                }
            } catch (err) { }
        };

        if (id) {
            fetchProduct();
            fetchGarage();
        }
    }, [id]);

    const getImageUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('/')) {
            const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
            return `${baseUrl}${url}`;
        }
        return url;
    };

    if (loading) {
        return (
            <div className="product-details-container loading-state">
                <div className="spinner"></div>
                <p>Loading Item Listing...</p>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="product-details-container error-state">
                <div className="error-box">
                    <h2>Oops!</h2>
                    <p>{error || 'Something went wrong while fetching the item.'}</p>
                    <button className="btn btn-primary" onClick={() => navigate(-1)}>Go Back</button>
                </div>
            </div>
        );
    }

    // Process Images
    let images = [];
    if (product.images) {
        if (typeof product.images === 'string') {
            try {
                images = JSON.parse(product.images);
            } catch (e) {
                images = [];
            }
        } else if (Array.isArray(product.images)) {
            images = product.images;
        }
    }
    const mainImage = images.length > 0 ? getImageUrl(images[0]) : null;
    const secondaryImages = images.slice(1, 3).map(getImageUrl);

    const price = product.price || 0;

    // Exact dynamic buyer fee logic from Mobile App
    const calculateBuyerFee = (priceStr) => {
        if (priceStr === undefined || priceStr === null) return '';
        const match = String(priceStr).match(/([^\d.,\s]+)?[\s]*([\d.,]+)/);
        const symbol = match ? (match[1] || '£') : '£';
        return `${symbol}1.00`;
    };
    const buyerFeeText = calculateBuyerFee(price);

    const distance = product.distance ? Math.round(product.distance * 1000) : 1000;
    const timeWalk = product.distance ? Math.round(product.distance * 20) : 25;

    return (
        <div className="product-details-container container">
            {/* Header */}
            <header className="product-header">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                    <span>Item Listing</span>
                </button>
            </header>

            {/* Main Content Grid */}
            <div className="product-main-grid">

                {/* Left: Images */}
                <div className="product-images-section">
                    <div className="main-image-wrapper">
                        {mainImage ? (
                            <img src={mainImage} className="main-image" alt={product.title} />
                        ) : (
                            <div className="no-image-placeholder">No Image Available</div>
                        )}
                        <button
                            className={`favorite-btn-large ${isFavorite ? 'active' : ''}`}
                            onClick={() => setIsFavorite(!isFavorite)}
                        >
                            <Heart size={32} fill={isFavorite ? '#111' : 'transparent'} stroke={isFavorite ? '#111' : '#666'} />
                        </button>
                        {product.badges && product.badges.length > 0 && (
                            <div className="badges-wrapper">
                                {product.badges.filter(b => b.type === 'visibility').map((badge, index) => {
                                    const config = getBadgeConfig(badge);
                                    return (
                                        <div key={index} className="badge-tag" style={{ backgroundColor: config.color }}>
                                            {config.label}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div className="secondary-images-vertical">
                        <div className="secondary-image-box">
                            {secondaryImages[0] ? <img src={secondaryImages[0]} alt="View 2" /> : <div className="no-image-small"></div>}
                        </div>
                        <div className="secondary-image-box">
                            {secondaryImages[1] ? <img src={secondaryImages[1]} alt="View 3" /> : <div className="no-image-small"></div>}
                        </div>
                    </div>
                </div>

                {/* Right: Info */}
                <div className="product-info-section">
                    <div className="info-header">
                        <h1 className="product-title">{product.title}</h1>
                        <span className="product-size">size {product.size_name || product.size || 'N/A'}</span>
                        <span className="product-condition">{product.condition_name || product.condition || 'Very good'}</span>
                    </div>

                    <div className="price-block">
                        <div className="base-price">£{price}</div>
                        <div className="fee-price">
                            Buyer's Fee {buyerFeeText}
                            <CheckCircle2 size={16} className="verified-icon" />
                        </div>
                        <div className="distance-info">
                            Distance: {distance} m / {timeWalk} min walk
                        </div>
                    </div>

                    <div className="description-block">
                        <h3>Description</h3>
                        <p>{product.description || 'No description provided.'}</p>
                    </div>

                    <table className="specs-table">
                        <tbody>
                            <tr><td>Category</td><td>{product.category_name || product.category || 'Category'}</td></tr>
                            <tr><td>Distance</td><td>{distance} m</td></tr>
                            <tr><td>Price</td><td>£{price}</td></tr>
                            <tr><td>Condition</td><td>{product.condition_name || product.condition || 'Very Good'}</td></tr>
                            <tr><td>Gender</td><td>{product.gender_name || product.gender || 'Any'}</td></tr>
                            <tr><td>Age</td><td>{product.age_name || product.age || 'Any'}</td></tr>
                            <tr><td>Size</td><td>{product.size_name || product.size || 'N/A'}</td></tr>
                            <tr><td>Colour</td><td>{product.color_name || product.color || 'Brown-orange'}</td></tr>
                        </tbody>
                    </table>

                    <button className="text-link hide-info-btn">hide info</button>

                    <div className="action-buttons">
                        <button
                            className="btn btn-outline btn-offer"
                            onClick={() => navigate(`/chat/${product.id}`, { state: { title: product.title } })}
                        >
                            Make an offer
                        </button>
                        <button className="btn btn-primary btn-buy">Buy</button>
                    </div>

                    <div className="disclaimer-link">
                        Our <a href="#fee">Buyer's Fee & Disclaimers</a>
                    </div>
                </div>
            </div>

            {/* Lower Statistics and Seller Info */}
            <div className="product-bottom-panels">
                <div className="user-statistics-panel">
                    <h3>User statistics</h3>
                    <p>Lorem: Lorem ipsum dolores est, lorem ipsum.</p>
                    <p>Lorem: Lorem ipsum dolores est, lorem ipsum.</p>
                    <p>Lorem: Lorem ipsum dolores est, lorem ipsum.</p>
                    <p>Lorem: Lorem ipsum dolores est, lorem ipsum.</p>
                    <p>Lorem: Lorem ipsum dolores est, lorem ipsum.</p>
                    <button className="text-link">hide info</button>
                </div>

                <div className="seller-profile-panel">
                    <div className="seller-top">
                        <div className="seller-avatar">
                            {(product.seller_avatar || product.seller?.avatar) ? (
                                <img src={getImageUrl(product.seller_avatar || product.seller?.avatar)} alt={product.seller_name || product.seller?.name || 'Seller'} />
                            ) : (
                                <div className="avatar-placeholder">👤</div>
                            )}
                        </div>
                        <div className="seller-details">
                            <div className="seller-name">{product.seller?.name || product.seller?.username || 'JohnnyR1998'}</div>
                            <div className="seller-stars">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <Star key={star} size={14} fill={star <= (product.seller?.average_rating || 5) ? '#FFD700' : 'none'} color="#FFD700" />
                                ))}
                            </div>
                        </div>
                        <div className="seller-links">
                            <a href="#feedbacks">Read <strong>Feedbacks</strong></a>
                            <a href="#listings">View <strong>Listings</strong></a>
                        </div>
                    </div>
                    <button
                        className="btn btn-outline btn-chat"
                        onClick={() => navigate(`/chat/${product.id}`, { state: { title: product.title } })}
                    >
                        Chat now
                    </button>
                </div>

                <div className="buyer-fee-panel">
                    <h3>Buyer's Fee</h3>
                    <p>Lorem ipsum dolores est, lorem ipsum dolores es, lorem ipsum dolores est, lorem ipsum...</p>
                    <button className="text-link">more info</button>
                </div>
            </div>

            <div className="resale-disclaimer">
                <strong>Resale Disclaimer:</strong> Lorem ipsum dolores est, lorem ipsum dolores es, lorem ipsum dolores est, lorem ipsum... + Refund Policy + Consumer Act for secondd hand C2C and B2C.
                <br /><button className="text-link">more info</button>
            </div>

            {/* HomeMarket & ShowCasing Tabs (Garage) */}
            <div className="tabs-section">
                <div className="tabs-header">
                    <button
                        className={`tab-button ${activeTab === 'HomeMarket' ? 'active' : ''}`}
                        onClick={() => setActiveTab('HomeMarket')}
                    >
                        HomeMarket
                    </button>
                    <button
                        className={`tab-button ${activeTab === 'ShowCasing' ? 'active' : ''}`}
                        onClick={() => setActiveTab('ShowCasing')}
                    >
                        ShowCasing
                    </button>
                </div>
                <div className="garage-text">Garage by {product.seller_name || product.seller?.name || product.seller?.username || 'User'}</div>

                <div className="garage-grid">
                    {garageProducts.map((item, i) => (
                        <div key={i} className="garage-item" onClick={() => navigate(`/product/${item.id}`)}>
                            <div className="garage-image-wrapper">
                                <img src={getImageUrl(item.images?.[0]) || 'https://placehold.co/150x150'} alt={item.title} />
                                <Heart size={16} color="#505050" className="garage-heart" />
                            </div>
                            <h4 className="garage-item-title">{item.title}</h4>
                            <div className="garage-item-price">£{item.price}</div>
                            <div className="garage-item-distance">Distance: {item.distance ? parseFloat(item.distance).toFixed(0) : 600} m / 7 min walk</div>
                        </div>
                    ))}
                </div>

                <div className="location-disclaimer">
                    Our <a href="#location">Location & Safety Disclaimers</a>
                </div>
            </div>
        </div>
    );
};

export default ProductDetails;

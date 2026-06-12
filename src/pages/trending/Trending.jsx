import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import './Trending.css';
import Navbar from '../../components/layout/Navbar';
import SEOSchema from '../../components/common/SEOSchema';

const Trending = ({ type = 'general' }) => {
    const navigate = useNavigate();
    const { categoryName } = useParams();
    
    const [galleries, setGalleries] = useState([]);
    const [feedItems, setFeedItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [type, categoryName]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch galleries relevant to this type
            const galleryRes = await api.get('/trending/galleries');
            if (galleryRes.data?.success) {
                const allGalleries = galleryRes.data.data.galleries;
                // Filter by type or if 'category' then by category_slug
                const filteredGalleries = allGalleries.filter(g => {
                    if (type === 'general') return g.gallery_type === 'general';
                    if (type === 'category') return g.gallery_type === 'category' && g.category_slug === categoryName;
                    return g.gallery_type === type;
                });
                setGalleries(filteredGalleries);
            }

            // Fetch auto-feed
            let url = `/trending/feed?type=${type}`;
            if (categoryName) url += `&category=${categoryName}`;
            
            const feedRes = await api.get(url);
            if (feedRes.data?.success) {
                setFeedItems(feedRes.data.data.items);
            }
        } catch (error) {
            console.error('Error fetching trending data', error);
        } finally {
            setLoading(false);
        }
    };

    // Sub-filters hardcoded for demo, normally fetched from API categories
    const subFilters = ['Jeans', 'Shirts', 'Shoes', 'Accessories', 'Dresses'];

    return (
        <div className="trending-page">
            <SEOSchema 
                type="General" 
                data={{ 
                    title: `Trending ${type !== 'general' ? type.charAt(0).toUpperCase() + type.slice(1) : ''} Items`, 
                    description: "Browse the most popular, trending second-hand items and collections right now on RoundBuy." 
                }} 
            />
            <Navbar />
            
            {/* Header Tabs */}
            <div className="trending-header-tabs">
                <Link to="/trending" className={`trending-tab ${type === 'general' ? 'active' : ''}`}>General</Link>
                <Link to="/trending/women" className={`trending-tab ${type === 'women' ? 'active' : ''}`}>Women</Link>
                <Link to="/trending/men" className={`trending-tab ${type === 'men' ? 'active' : ''}`}>Men</Link>
                <Link to="/trending/children" className={`trending-tab ${type === 'children' ? 'active' : ''}`}>Children</Link>
            </div>

            {/* Sub-filters */}
            <div className="trending-subfilters">
                {subFilters.map(filter => (
                    <button key={filter} className="subfilter-btn">{filter}</button>
                ))}
            </div>

            <div className="trending-content">
                {loading ? (
                    <div className="p-8 text-center">Loading trending...</div>
                ) : (
                    <>
                        {/* Curated Galleries */}
                        {galleries.length > 0 && (
                            <div className="trending-galleries-section">
                                <h2 className="trending-section-title">Curated Collections</h2>
                                <div className="trending-galleries-grid">
                                    {galleries.map(g => (
                                        <div key={g.id} className="trending-gallery-card" onClick={() => navigate(`/trending/gallery/${g.id}`)}>
                                            <img src={g.hero_image_url || 'https://placehold.co/600x800'} alt={g.name} className="gallery-img" />
                                            <div className="gallery-overlay">
                                                <h3>{g.name}</h3>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Trending Feed */}
                        <div className="trending-feed-section">
                            <h2 className="trending-section-title">Trending Right Now</h2>
                            <div className="trending-feed-grid">
                                {feedItems.map(item => (
                                    <div key={item.id} className="trending-feed-card" onClick={() => navigate(`/product/${item.id}`)}>
                                        <img src={item.images?.[0] || 'https://placehold.co/400'} alt={item.title} className="feed-img" />
                                        <div className="feed-info">
                                            <h4>{item.title}</h4>
                                            <p>{item.currency_code} {item.price}</p>
                                        </div>
                                    </div>
                                ))}
                                {feedItems.length === 0 && <p>No items found.</p>}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Trending;

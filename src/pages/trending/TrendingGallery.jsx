import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import api from '../../services/api';
import './Trending.css';
import Navbar from '../../components/layout/Navbar';

const TrendingGallery = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [gallery, setGallery] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchGalleryData();
    }, [id]);

    const fetchGalleryData = async () => {
        setLoading(true);
        try {
            // In a real scenario, we might want an endpoint to just get a single gallery by ID.
            // For now, fetch all and find it.
            const galleryRes = await api.get('/trending/galleries');
            if (galleryRes.data?.success) {
                const found = galleryRes.data.data.galleries.find(g => g.id === parseInt(id));
                setGallery(found);
            }

            const itemsRes = await api.get(`/trending/galleries/${id}/items`);
            if (itemsRes.data?.success) {
                setItems(itemsRes.data.data.items);
            }
        } catch (error) {
            console.error('Error fetching gallery details', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center mt-16">Loading gallery...</div>;
    if (!gallery) return <div className="p-8 text-center mt-16">Gallery not found</div>;

    return (
        <div className="trending-gallery-page">
            <Navbar />
            
            <div className="gallery-header-section" style={{ backgroundImage: `url(${gallery.hero_image_url})` }}>
                <div className="gallery-header-overlay">
                    <button className="back-btn" onClick={() => navigate(-1)}>
                        <ChevronLeft size={24} color="#fff" />
                    </button>
                    <div className="gallery-header-content">
                        <h1>{gallery.name}</h1>
                        {gallery.description && <p>{gallery.description}</p>}
                    </div>
                </div>
            </div>

            <div className="gallery-items-container">
                <div className="trending-feed-grid">
                    {items.map(item => (
                        <div key={item.id} className="trending-feed-card" onClick={() => navigate(`/product/${item.id}`)}>
                            <img src={item.images?.[0] || 'https://placehold.co/400'} alt={item.title} className="feed-img" />
                            <div className="feed-info">
                                <h4>{item.title}</h4>
                                <p>{item.currency_code} {item.price}</p>
                            </div>
                        </div>
                    ))}
                    {items.length === 0 && <p className="text-gray-500">No items currently in this collection.</p>}
                </div>
            </div>
        </div>
    );
};

export default TrendingGallery;

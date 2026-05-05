import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { Tag, RefreshCw, ChevronRight, Search, ChevronLeft } from 'lucide-react';
import offersService from '../../../services/offersService';
import './Offers.css';

const Offers = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    
    const [activeTab, setActiveTab] = useState('received'); // received (seller), sent (buyer)
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const fetchOffers = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);
            
            setError(null);
            const type = activeTab === 'sent' ? 'buyer' : 'seller';
            console.log(`[Offers] Fetching ${type} offers`);
            const response = await offersService.getUserOffers({ type });
            
            if (response && response.success) {
                setOffers(response.offers || []);
            } else {
                setError(response?.message || t('Failed to load offers'));
            }
        } catch (err) {
            console.error('[Offers] Error fetching offers:', err);
            setError(t('An error occurred'));
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [activeTab, t]);

    useEffect(() => {
        fetchOffers();
    }, [fetchOffers]);

    const handleOfferClick = (id) => {
        if (id) {
            navigate(`/settings/manage-offers/${id}`);
        }
    };

    const getImageUrl = (item) => {
        if (!item) return 'https://via.placeholder.com/100';
        
        const images = item.advertisement_images || item.advertisement?.images;
        if (!images) return 'https://via.placeholder.com/100';

        try {
            let imgList = images;
            if (typeof images === 'string') {
                imgList = JSON.parse(images);
                if (typeof imgList === 'string') imgList = JSON.parse(imgList);
            }
            
            if (imgList && Array.isArray(imgList) && imgList.length > 0) {
                const img = imgList[0];
                const path = typeof img === 'string' ? img : img.path || img.uri || img.url;
                if (!path) return 'https://via.placeholder.com/100';
                if (path.startsWith('http')) return path;
                const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
                return `${apiUrl}${path.startsWith('/') ? '' : '/'}${path}`;
            }
        } catch (e) {
            console.warn('[Offers] Error parsing images', e);
        }
        return 'https://via.placeholder.com/100';
    };

    return (
        <div className="offers-page-container">
            <div className="offers-header">
                <div className="header-left">
                    <button className="back-button" onClick={() => navigate(-1)}>
                        <ChevronLeft size={24} />
                    </button>
                    <h3>{t('Manage Product offers')}</h3>
                </div>
                <button 
                    className={`refresh-btn ${refreshing ? 'spinning' : ''}`} 
                    onClick={() => fetchOffers(true)}
                    disabled={loading || refreshing}
                >
                    <RefreshCw size={20} />
                </button>
            </div>

            <div className="offers-tabs">
                <button 
                    className={`tab-item ${activeTab === 'sent' ? 'active' : ''}`}
                    onClick={() => setActiveTab('sent')}
                >
                    {t('Sent Offers')}
                </button>
                <button 
                    className={`tab-item ${activeTab === 'received' ? 'active' : ''}`}
                    onClick={() => setActiveTab('received')}
                >
                    {t('Received Offers')}
                </button>
            </div>

            <div className="offers-content">
                {loading && !refreshing ? (
                    <div className="loading-state">
                        <div className="ma-spinner"></div>
                    </div>
                ) : error ? (
                    <div className="ma-error-state">
                        <p>{error}</p>
                        <button className="ma-btn-retry" onClick={() => fetchOffers()}>{t('Retry')}</button>
                    </div>
                ) : offers.length === 0 ? (
                    <div className="empty-offers">
                        <Tag size={64} color="#e5e7eb" />
                        <p>{t(`No offers found as ${activeTab === 'sent' ? 'buyer' : 'seller'}`)}</p>
                    </div>
                ) : (
                    <div className="offers-list">
                        {offers.map(offer => {
                            if (!offer) return null;
                            const ad = offer.advertisement || offer;
                            const activityType = ad.activity_type || 'SELL';
                            
                            return (
                                <div key={offer.id} className="offer-item-card" onClick={() => handleOfferClick(offer.advertisement_id || offer.id)}>
                                    <div className="item-image-container">
                                        <img src={getImageUrl(offer)} alt={ad.title || 'Product'} className="item-image" />
                                    </div>
                                    <div className="item-details">
                                        <div className="item-header">
                                            <h4 className="item-title">{ad.title || t('Product')}</h4>
                                            <span className="activity-badge">{activityType.toUpperCase()}</span>
                                        </div>
                                        <p className="offer-instruction">{t('View item offer history')}</p>
                                        <div className="view-history-action">
                                            <span>{t('View Offer history')}</span>
                                            <ChevronRight size={18} />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Offers;

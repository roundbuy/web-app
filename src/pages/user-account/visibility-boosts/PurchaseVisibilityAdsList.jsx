import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { ChevronLeft, Search, RefreshCw, AlertCircle, Check } from 'lucide-react';
import advertisementService from '../../../services/advertisementService';
import './PurchaseVisibilityAdsList.css';

const PurchaseVisibilityAdsList = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const routerLocation = useLocation();
    
    const choiceData = routerLocation.state; // contains plan, duration, radius

    const [ads, setAds] = useState([]);
    const [selectedAdId, setSelectedAdId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const fetchAds = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);
            
            setError(null);
            
            const response = await advertisementService.getUserAdvertisements({ 
                status: 'published',
                limit: 50 
            });

            if (response.success) {
                setAds(response.data.advertisements || []);
            } else {
                setError(response.message || t('Failed to load advertisements'));
            }
        } catch (err) {
            console.error('Error fetching ads:', err);
            setError(t('An error occurred while fetching your advertisements'));
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [t]);

    useEffect(() => {
        if (!choiceData?.plan || !choiceData?.duration) {
            navigate('/settings/visibility-boosts');
            return;
        }
        fetchAds();
    }, [fetchAds, choiceData, navigate]);

    const handleContinue = () => {
        if (!selectedAdId) return;
        
        const selectedAd = ads.find(a => a.id === selectedAdId);
        
        navigate(`/settings/visibility-boosts/cart`, { 
            state: { 
                ...choiceData,
                advertisement: selectedAd
            } 
        });
    };

    const getImageUrl = (images) => {
        if (!images) return 'https://via.placeholder.com/80';
        try {
            const imgList = typeof images === 'string' ? JSON.parse(images) : images;
            if (imgList && imgList.length > 0) {
                const img = imgList[0];
                const path = typeof img === 'string' ? img : img.path || img.uri;
                if (path && path.startsWith('http')) return path;
                const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
                return `${apiUrl}${path.startsWith('/') ? '' : '/'}${path}`;
            }
        } catch (e) {
            console.warn('Error parsing images', e);
        }
        return 'https://via.placeholder.com/80';
    };

    return (
        <div className="purchase-visibility-ads-container">
            <div className="pval-header">
                <button className="pval-back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                    <span>{t('Select an Advertisement')}</span>
                </button>
                <button 
                    className={`pval-btn-refresh ${refreshing ? 'spinning' : ''}`} 
                    onClick={() => fetchAds(true)}
                    disabled={loading || refreshing}
                >
                    <RefreshCw size={18} />
                </button>
            </div>

            <div className="pval-content">
                <div className="pval-intro">
                    <p>{t('Pick one of your active listings to apply the boost to.')}</p>
                </div>

                {loading && !refreshing ? (
                    <div className="pval-loading"><div className="ma-spinner"></div></div>
                ) : error ? (
                    <div className="pval-error"><AlertCircle /> <p>{error}</p></div>
                ) : ads.length === 0 ? (
                    <div className="pval-empty">
                        <Search size={48} color="#d1d5db" />
                        <p>{t('No active ads found to boost')}</p>
                        <button className="ma-btn-post" onClick={() => navigate('/post-ad')}>{t('Post New Ad')}</button>
                    </div>
                ) : (
                    <div className="pval-ads-grid">
                        {ads.map(ad => (
                            <div 
                                key={ad.id} 
                                className={`pval-ad-card ${selectedAdId === ad.id ? 'selected' : ''}`}
                                onClick={() => setSelectedAdId(ad.id)}
                            >
                                <div className="pval-ad-img" style={{ backgroundImage: `url(${getImageUrl(ad.images)})` }}></div>
                                <div className="pval-ad-info">
                                    <h4 className="pval-ad-title">{ad.title}</h4>
                                    <p className="pval-ad-price">{ad.currency} {ad.price}</p>
                                    <div className="pval-ad-meta">
                                        <span className="pval-ad-location">{ad.city}, {ad.country}</span>
                                    </div>
                                </div>
                                <div className={`pval-checkbox ${selectedAdId === ad.id ? 'checked' : ''}`}>
                                    {selectedAdId === ad.id && <Check size={14} color="#fff" />}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="pval-footer">
                    <button 
                        className="pval-btn-continue" 
                        disabled={!selectedAdId}
                        onClick={handleContinue}
                    >
                        {t('Add to Cart')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PurchaseVisibilityAdsList;

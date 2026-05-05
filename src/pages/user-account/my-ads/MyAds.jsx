import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { Edit, Trash2, Eye, TrendingUp, Search, RefreshCw, ChevronRight } from 'lucide-react';
import advertisementService from '../../../services/advertisementService';
import './MyAds.css';

const MyAds = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    
    const [activeTab, setActiveTab] = useState('all'); // all, published, draft
    const [ads, setAds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const fetchAds = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);
            
            setError(null);
            
            const status = activeTab === 'all' ? '' : activeTab;
            const response = await advertisementService.getUserAdvertisements({ 
                status: status,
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
    }, [activeTab, t]);

    useEffect(() => {
        fetchAds();
    }, [fetchAds]);

    const handleAdClick = (adId) => {
        navigate(`/settings/my-ads/${adId}`);
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'published': return t('account.ads_active', 'Active');
            case 'draft': return t('account.ads_draft', 'Draft');
            case 'pending': return t('account.ads_pending', 'Pending');
            case 'sold': return t('account.ads_sold', 'Sold');
            case 'expired': return t('account.ads_expired', 'Expired');
            default: return status;
        }
    };

    const getImageUrl = (images) => {
        if (!images) return 'https://via.placeholder.com/150';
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
        return 'https://via.placeholder.com/150';
    };

    return (
        <div className="my-ads-container">
            <div className="ma-header-row">
                <div className="ma-header-left">
                    <h3 className="ma-section-heading">{t('account.my_ads', 'My Listings')}</h3>
                    <button 
                        className={`ma-btn-refresh ${refreshing ? 'spinning' : ''}`} 
                        onClick={() => fetchAds(true)}
                        disabled={loading || refreshing}
                    >
                        <RefreshCw size={18} />
                    </button>
                </div>
                <button className="ma-btn-post" onClick={() => navigate('/post-ad')}>
                    {t('account.post_new_ad', 'Post New Ad')}
                </button>
            </div>

            <div className="ma-tabs">
                <button 
                    className={`ma-tab ${activeTab === 'all' ? 'active' : ''}`}
                    onClick={() => setActiveTab('all')}
                >
                    {t('common.all', 'All')}
                </button>
                <button 
                    className={`ma-tab ${activeTab === 'published' ? 'active' : ''}`}
                    onClick={() => setActiveTab('published')}
                >
                    {t('account.ads_active', 'Active')}
                </button>
                <button 
                    className={`ma-tab ${activeTab === 'draft' ? 'active' : ''}`}
                    onClick={() => setActiveTab('draft')}
                >
                    {t('account.ads_inactive', 'Inactive')}
                </button>
            </div>

            <div className="ma-list-content">
                {loading && !refreshing ? (
                    <div className="ma-loading-state">
                        <div className="ma-spinner"></div>
                        <p>{t('common.loading', 'Loading...')}</p>
                    </div>
                ) : error ? (
                    <div className="ma-error-state">
                        <p>{error}</p>
                        <button className="ma-btn-retry" onClick={() => fetchAds()}>{t('common.retry', 'Retry')}</button>
                    </div>
                ) : ads.length === 0 ? (
                    <div className="ma-empty-state">
                        <Search size={48} color="#d1d5db" />
                        <p>{t('account.no_ads_found', `No ${activeTab} ads found.`)}</p>
                    </div>
                ) : (
                    <div className="ma-grid">
                        {ads.map(ad => (
                            <div key={ad.id} className="ma-card" onClick={() => handleAdClick(ad.id)}>
                                <div className="ma-card-image" style={{ backgroundImage: `url(${getImageUrl(ad.images)})` }}>
                                    <div className={`ma-type-badge type-${ad.activity_type?.toLowerCase() || 'default'}`}>
                                        {ad.activity_type || 'N/A'}
                                    </div>
                                </div>
                                <div className="ma-card-content">
                                    <div className="ma-top-row">
                                        <h4 className="ma-ad-title">{ad.title}</h4>
                                        <span className="ma-ad-price">{ad.currency} {ad.price}</span>
                                    </div>
                                    <div className="ma-mid-row">
                                        <span className="ma-ad-location">{ad.city}{ad.city && ad.country ? ', ' : ''}{ad.country}</span>
                                        <div className={`ma-status-badge status-${ad.status}`}>
                                            {getStatusText(ad.status)}
                                        </div>
                                    </div>
                                    <div className="ma-bottom-row">
                                        <div className="ma-view-listing-text">
                                            {t('account.view_listing', 'View Listing')}
                                            <ChevronRight size={14} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyAds;

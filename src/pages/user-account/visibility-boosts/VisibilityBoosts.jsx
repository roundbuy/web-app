import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { Eye, TrendingUp, Calendar, RefreshCw, ChevronRight, Tag, Info, MapPin } from 'lucide-react';
import advertisementService from '../../../services/advertisementService';
import './VisibilityBoosts.css';

const VisibilityBoosts = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    
    const [activeTab, setActiveTab] = useState('purchase'); // my-boosts, purchase
    const [boosts, setBoosts] = useState([]);
    const [plans, setPlans] = useState([]);
    const [distancePlans, setDistancePlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);
            
            setError(null);
            
            // Fetch both in parallel
            const [boostsRes, plansRes] = await Promise.all([
                advertisementService.getUserAdvertisements({ has_boosts: true }),
                advertisementService.getAdvertisementPlans()
            ]);

            // Note: Mobile uses /visibility-ads/my-boosts which returns boosts directly.
            // My advertisementService.getUserAdvertisements needs to support this or I use api directly.
            // Let's use api directly for my-boosts to be safe if service is not ready.
            try {
                const myBoostsRes = await advertisementService.getUserAdvertisements({ has_boosts: 1 });
                if (myBoostsRes.success) {
                    setBoosts(myBoostsRes.data.advertisements || []);
                }
            } catch (e) {
                console.error('Error fetching my boosts', e);
            }

            if (plansRes.success) {
                setPlans(plansRes.data.plans || []);
                setDistancePlans(plansRes.data.distance_plans || []);
            } else {
                setError(plansRes.message || t('Failed to load plans'));
            }
        } catch (err) {
            console.error('Error fetching visibility data:', err);
            setError(t('An error occurred while loading visibility data'));
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [t]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleTypeSelect = (type, typePlans) => {
        navigate(`/settings/visibility-boosts/choices`, { 
            state: { 
                planType: type,
                plans: typePlans,
                distancePlans: distancePlans
            } 
        });
    };

    const getGroupedPlans = () => {
        const grouped = {};
        plans.forEach(plan => {
            const type = plan.plan_type || 'other';
            if (!grouped[type]) grouped[type] = [];
            grouped[type].push(plan);
        });
        return grouped;
    };

    const getTypeDisplayName = (type) => {
        const types = {
            'rise_to_top': t('Rise to Top'),
            'top_spot': t('TopSpot'),
            'show_casing': t('ShowCasing'),
            'targeted': t('Targeted Ad'),
            'fast': t('Fast Ad'),
            'home_market': t('HomeMarket'),
            'garage_sales': t('GarageSales')
        };
        return types[type] || type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    };

    const getTypeDescription = (type) => {
        const descs = {
            'rise_to_top': t('Get noticed first! Your listing is risen to the top of search results once in a day.'),
            'top_spot': t('Secure the #1 spot in search results for maximum visibility.'),
            'show_casing': t('Premium placement on homepage and category pages.'),
            'targeted': t('Reach your specific audience with location-based targeting.'),
            'fast': t('Quick boost for urgent sales.'),
        };
        return descs[type] || t('Boost your ad visibility');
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
        <div className="vb-container">
            <div className="vb-header-row">
                <div className="vb-header-left">
                    <h3 className="vb-section-heading">{t('Visibility Boosts')}</h3>
                    <button 
                        className={`vb-btn-refresh ${refreshing ? 'spinning' : ''}`} 
                        onClick={() => fetchData(true)}
                        disabled={loading || refreshing}
                    >
                        <RefreshCw size={18} />
                    </button>
                </div>
            </div>

            <div className="vb-tabs">
                <button 
                    className={`vb-tab ${activeTab === 'purchase' ? 'active' : ''}`}
                    onClick={() => setActiveTab('purchase')}
                >
                    {t('Boost Your Item')}
                </button>
                <button 
                    className={`vb-tab ${activeTab === 'my-boosts' ? 'active' : ''}`}
                    onClick={() => setActiveTab('my-boosts')}
                >
                    {t('My Boosts')}
                </button>
            </div>

            <div className="vb-content">
                {loading && !refreshing ? (
                    <div className="ma-loading-state">
                        <div className="ma-spinner"></div>
                        <p>{t('common.loading', 'Loading...')}</p>
                    </div>
                ) : error ? (
                    <div className="ma-error-state">
                        <p>{error}</p>
                        <button className="ma-btn-retry" onClick={() => fetchData()}>{t('common.retry', 'Retry')}</button>
                    </div>
                ) : activeTab === 'purchase' ? (
                    <div className="vb-purchase-section">
                        <div className="vb-intro">
                            <Info size={20} color="#3b82f6" />
                            <p>{t('Boost your listings to get more visibility, more clicks and sell faster.')}</p>
                        </div>
                        <div className="vb-types-grid">
                            {Object.entries(getGroupedPlans()).map(([type, typePlans]) => {
                                const prices = typePlans.map(p => parseFloat(p.discounted_price || p.price || 0));
                                const minPrice = Math.min(...prices);
                                const maxPrice = Math.max(...prices);
                                const currency = typePlans[0]?.currency_code === 'GBP' ? '£' : '£';
                                
                                return (
                                    <div key={type} className="vb-type-card">
                                        <div className={`vb-plan-icon-wrapper plan-${type.replace(/_/g, '-')}`}>
                                            <TrendingUp size={24} />
                                        </div>
                                        <div className="vb-plan-info">
                                            <div className="vb-plan-header">
                                                <h4 className="vb-plan-title">{getTypeDisplayName(type)}</h4>
                                                <div className="vb-plan-price-range">
                                                    {currency}{minPrice.toFixed(2)} {minPrice !== maxPrice ? `- ${currency}${maxPrice.toFixed(2)}` : ''}
                                                </div>
                                            </div>
                                            <p className="vb-plan-desc">{getTypeDescription(type)}</p>
                                            <div className="vb-plan-meta">
                                                <span className="vb-meta-tag"><Calendar size={12} /> {t('Multple Durations')}</span>
                                                <span className="vb-meta-tag"><MapPin size={12} /> {t('Up to 10km+')}</span>
                                            </div>
                                        </div>
                                        <button className="vb-btn-select" onClick={() => handleTypeSelect(type, typePlans)}>
                                            {t('Select')}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <div className="vb-my-boosts-section">
                        {boosts.length === 0 ? (
                            <div className="vb-empty-state">
                                <Eye size={56} color="#d1d5db" />
                                <p>{t('No active boosts found')}</p>
                                <button className="ma-btn-post" onClick={() => setActiveTab('purchase')}>
                                    {t('Boost Now')}
                                </button>
                            </div>
                        ) : (
                            <div className="vb-boosts-list">
                                {boosts.map(ad => (
                                    ad.boosts?.map(boost => (
                                        <div key={boost.id} className="vb-boost-item">
                                            <div className="vb-boost-img" style={{ backgroundImage: `url(${getImageUrl(ad.images)})` }}></div>
                                            <div className="vb-boost-info">
                                                <h4 className="vb-boost-title">{ad.title}</h4>
                                                <p className="vb-boost-type">{boost.plan_name || 'Visibility Boost'}</p>
                                                <p className="vb-boost-date">
                                                    {t('Expires on')}: {new Date(boost.expires_at).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <span className={`vb-status-badge status-${boost.status}`}>
                                                {boost.status}
                                            </span>
                                        </div>
                                    ))
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default VisibilityBoosts;

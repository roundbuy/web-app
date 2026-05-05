import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { ChevronLeft, Search, Check, AlertCircle, Package, Info, RefreshCw } from 'lucide-react';
import advertisementService from '../../../services/advertisementService';
import './VisibilityProductSelector.css';

const VisibilityProductSelector = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const routerLocation = useLocation();
    
    const choiceData = routerLocation.state; // contains planType, plans, distancePlans, selectedPlan, selectedDistance

    const [ads, setAds] = useState([]);
    const [selectedProducts, setSelectedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [error, setError] = useState(null);

    const isShowcase = choiceData?.planType === 'show_casing';
    const MIN_PRODUCTS = isShowcase ? 7 : 1;
    const MAX_PRODUCTS = isShowcase ? 10 : 50; // allow up to 50 for regular types

    const fetchAds = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);
            
            setError(null);
            const response = await advertisementService.getUserAdvertisements({ 
                status: 'published',
                limit: 100 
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
        if (!choiceData?.planType || !choiceData?.selectedPlan) {
            navigate('/settings/visibility-boosts');
            return;
        }
        fetchAds();
    }, [fetchAds, choiceData, navigate]);

    const handleProductToggle = (product) => {
        const isSelected = selectedProducts.some(p => p.id === product.id);

        if (isSelected) {
            setSelectedProducts(selectedProducts.filter(p => p.id !== product.id));
        } else {
            if (selectedProducts.length >= MAX_PRODUCTS) return;
            setSelectedProducts([...selectedProducts, product]);
        }
    };

    const handleContinue = () => {
        if (selectedProducts.length < MIN_PRODUCTS) return;
        
        navigate(`/settings/visibility-boosts/cart`, { 
            state: { 
                ...choiceData,
                selectedProducts: selectedProducts,
                showcaseProductIds: isShowcase ? selectedProducts.map(p => p.id) : [],
                // For cart display compatibility
                advertisement: selectedProducts.length === 1 ? selectedProducts[0] : {
                    title: isShowcase ? `${selectedProducts.length} Products Showcase` : `${selectedProducts.length} Products Boost`,
                    price: choiceData.selectedPlan.price,
                    currency: choiceData.selectedPlan.currency_code || 'GBP',
                    is_batch: true,
                    is_showcase: isShowcase,
                    items: selectedProducts
                }
            } 
        });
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

    const filteredAds = ads.filter(ad => 
        ad.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="vps-container">
            <div className="vps-header">
                <button className="vps-back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                    <span>{t('Select Listings')}</span>
                </button>
                <div className="vps-status-pill">
                    <span className={selectedProducts.length < MIN_PRODUCTS ? 'warning' : 'success'}>
                        {selectedProducts.length}
                    </span>
                    <button 
                        className={`vps-btn-refresh ${refreshing ? 'spinning' : ''}`} 
                        onClick={() => fetchAds(true)}
                        disabled={loading || refreshing}
                    >
                        <RefreshCw size={16} />
                    </button>
                </div>
            </div>

            <div className="vps-intro">
                <Info size={18} />
                <p>
                    {isShowcase 
                        ? t(`Select between ${MIN_PRODUCTS} and ${MAX_PRODUCTS} products for your Showcase boost.`)
                        : t('Select one or more listings to apply the boost to.')}
                </p>
            </div>

            <div className="vps-search-bar">
                <Search size={18} />
                <input 
                    type="text" 
                    placeholder={t('Search your listings...')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            <div className="vps-content">
                {loading && !refreshing ? (
                    <div className="vps-loading"><div className="ma-spinner"></div></div>
                ) : error ? (
                    <div className="vps-error"><AlertCircle /> <p>{error}</p></div>
                ) : ads.length === 0 ? (
                    <div className="vps-empty">
                        <Package size={48} color="#d1d5db" />
                        <p>{t('No active listings found')}</p>
                    </div>
                ) : (
                    <div className="vps-grid">
                        {filteredAds.map(ad => {
                            const isSelected = selectedProducts.some(p => p.id === ad.id);
                            const selectionIndex = selectedProducts.findIndex(p => p.id === ad.id);
                            
                            return (
                                <div 
                                    key={ad.id} 
                                    className={`vps-card ${isSelected ? 'selected' : ''}`}
                                    onClick={() => handleProductToggle(ad)}
                                >
                                    {isSelected && (
                                        <div className="vps-selection-badge">{selectionIndex + 1}</div>
                                    )}
                                    <div 
                                        className="vps-card-img" 
                                        style={{ backgroundImage: `url(${getImageUrl(ad.images)})` }}
                                    >
                                        <div className="vps-checkbox-indicator">
                                            {isSelected && <Check size={12} color="#fff" />}
                                        </div>
                                    </div>
                                    <div className="vps-card-info">
                                        <h4 className="vps-card-title">{ad.title}</h4>
                                        <p className="vps-card-price">{ad.currency} {ad.price}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className="vps-footer">
                <div className="vps-footer-info">
                    {selectedProducts.length < MIN_PRODUCTS ? (
                        <p className="vps-footer-hint warning">
                            {t(`Select ${MIN_PRODUCTS - selectedProducts.length} more`)}
                        </p>
                    ) : (
                        <p className="vps-footer-hint success">
                            {t('Ready to continue!')}
                        </p>
                    )}
                </div>
                <button 
                    className="vps-btn-main" 
                    disabled={selectedProducts.length < MIN_PRODUCTS}
                    onClick={handleContinue}
                >
                    {t('Continue')} ({selectedProducts.length})
                </button>
            </div>
        </div>
    );
};

export default VisibilityProductSelector;

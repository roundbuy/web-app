import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { ChevronLeft, Search, Check, AlertCircle, Package, Info } from 'lucide-react';
import advertisementService from '../../../services/advertisementService';
import './ShowcaseProductSelector.css';

const ShowcaseProductSelector = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const routerLocation = useLocation();
    
    const choiceData = routerLocation.state; // contains planType, plans, distancePlans, selectedPlan, selectedDistance

    const [ads, setAds] = useState([]);
    const [selectedProducts, setSelectedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [error, setError] = useState(null);

    const MIN_PRODUCTS = 7;
    const MAX_PRODUCTS = 10;

    const fetchAds = useCallback(async () => {
        try {
            setLoading(true);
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
        }
    }, [t]);

    useEffect(() => {
        if (!choiceData?.planType) {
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
            if (selectedProducts.length >= MAX_PRODUCTS) {
                // Could add a toast here
                return;
            }
            setSelectedProducts([...selectedProducts, product]);
        }
    };

    const handleContinue = () => {
        if (selectedProducts.length < MIN_PRODUCTS) return;
        
        navigate(`/settings/visibility-boosts/cart`, { 
            state: { 
                ...choiceData,
                selectedProducts: selectedProducts.map(p => p.id),
                showcaseProductIds: selectedProducts.map(p => p.id),
                // For cart display
                advertisement: {
                    title: `${selectedProducts.length} Products Showcase`,
                    price: choiceData.selectedPlan.price,
                    currency: choiceData.selectedPlan.currency_code || 'GBP',
                    is_showcase: true,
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
        <div className="showcase-selector-container">
            <div className="sps-header">
                <button className="sps-back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                    <span>{t('Select Products')}</span>
                </button>
                <div className="sps-counter">
                    <span className={selectedProducts.length < MIN_PRODUCTS ? 'warning' : 'success'}>
                        {selectedProducts.length} / {MAX_PRODUCTS}
                    </span>
                    <p>{t('Selected')}</p>
                </div>
            </div>

            <div className="sps-info-banner">
                <Info size={18} />
                <p>{t(`Select between ${MIN_PRODUCTS} and ${MAX_PRODUCTS} products for your Showcase Boost.`)}</p>
            </div>

            <div className="sps-search-bar">
                <Search size={18} />
                <input 
                    type="text" 
                    placeholder={t('Search your listings...')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            <div className="sps-content">
                {loading ? (
                    <div className="sps-loading"><div className="ma-spinner"></div></div>
                ) : error ? (
                    <div className="sps-error"><AlertCircle /> <p>{error}</p></div>
                ) : ads.length === 0 ? (
                    <div className="sps-empty">
                        <Package size={48} color="#d1d5db" />
                        <p>{t('No published ads found')}</p>
                    </div>
                ) : (
                    <div className="sps-grid">
                        {filteredAds.map(ad => {
                            const isSelected = selectedProducts.some(p => p.id === ad.id);
                            const selectionIndex = selectedProducts.findIndex(p => p.id === ad.id);
                            
                            return (
                                <div 
                                    key={ad.id} 
                                    className={`sps-card ${isSelected ? 'selected' : ''}`}
                                    onClick={() => handleProductToggle(ad)}
                                >
                                    {isSelected && (
                                        <div className="sps-selection-index">{selectionIndex + 1}</div>
                                    )}
                                    <div 
                                        className="sps-card-img" 
                                        style={{ backgroundImage: `url(${getImageUrl(ad.images)})` }}
                                    >
                                        <div className="sps-checkbox">
                                            {isSelected && <Check size={14} color="#fff" />}
                                        </div>
                                    </div>
                                    <div className="sps-card-info">
                                        <h4 className="sps-card-title">{ad.title}</h4>
                                        <p className="sps-card-price">{ad.currency} {ad.price}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className="sps-footer">
                <div className="sps-footer-text">
                    {selectedProducts.length < MIN_PRODUCTS ? (
                        <span>{t(`Select at least ${MIN_PRODUCTS - selectedProducts.length} more`)}</span>
                    ) : (
                        <span>{t('Ready to continue!')}</span>
                    )}
                </div>
                <button 
                    className="sps-btn-continue" 
                    disabled={selectedProducts.length < MIN_PRODUCTS}
                    onClick={handleContinue}
                >
                    {t('Continue')} ({selectedProducts.length})
                </button>
            </div>
        </div>
    );
};

export default ShowcaseProductSelector;

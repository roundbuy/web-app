import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { ChevronLeft, ShoppingCart, Tag, Clock, MapPin, ChevronRight } from 'lucide-react';
import './VisibilityCart.css';

const VisibilityCart = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const routerLocation = useLocation();
    const cartData = routerLocation.state || {}; // Ensure cartData is defined
    
    const { selectedPlan, selectedDistance, selectedProducts, advertisement } = cartData;
    const isShowcase = selectedPlan.plan_type === 'show_casing';
    const productCount = selectedProducts?.length || 1;
    
    const handleCheckout = () => {
        navigate(`/settings/visibility-boosts/payment`, { state: cartData });
    };

    const getImageUrl = (images) => {
        if (!images) return 'https://via.placeholder.com/100';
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
        return 'https://via.placeholder.com/100';
    };

    const planPrice = parseFloat(selectedPlan.discounted_price || selectedPlan.price || 0);
    // If not showcase, multiply by product count
    const basePrice = isShowcase ? planPrice : (planPrice * productCount);
    const distancePrice = selectedDistance ? (parseFloat(selectedDistance.price || 0) * productCount) : 0;
    
    const subtotal = basePrice + distancePrice;
    const vat = subtotal * 0.2; // Assuming 20% VAT
    const total = subtotal + vat;
    const currency = selectedPlan.currency_code === 'GBP' ? '£' : '£';

    return (
        <div className="visibility-cart-container">
            <div className="vc-header">
                <button className="vc-back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                    <span>{t('Checkout')}</span>
                </button>
            </div>

            <div className="vc-content">
                <div className="vc-section">
                    <h3 className="vc-section-title">{isShowcase ? t('Showcase Products') : t('Selected Products')}</h3>
                    <div className="vc-products-list">
                        {(selectedProducts || [advertisement]).map(ad => (
                            <div key={ad.id} className="vc-ad-card mini">
                                <img src={getImageUrl(ad.images)} alt={ad.title} className="vc-ad-img" />
                                <div className="vc-ad-info">
                                    <h4 className="vc-ad-title">{ad.title}</h4>
                                    <p className="vc-ad-price">{ad.currency} {ad.price}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="vc-section">
                    <h3 className="vc-section-title">{t('Visibility Boost')}</h3>
                    <div className="vc-plan-card">
                        <div className="vc-plan-icon"><Tag size={20} /></div>
                        <div className="vc-plan-info">
                            <h4 className="vc-plan-name">{selectedPlan.name}</h4>
                            <div className="vc-plan-meta">
                                <span className="vc-meta-item"><Clock size={14} /> {selectedPlan.duration_label || `${selectedPlan.duration_days} ${t('Days')}`}</span>
                                {selectedDistance && <span className="vc-meta-item"><MapPin size={14} /> {selectedDistance.radius} km</span>}
                            </div>
                        </div>
                        <button className="vc-btn-edit" onClick={() => navigate(-1)}>{t('Edit')}</button>
                    </div>
                </div>

                <div className="vc-summary-section">
                    <h3 className="vc-section-title">{t('Order Summary')}</h3>
                    <div className="vc-summary-table">
                        <div className="vc-summary-row">
                            <span>{selectedPlan.name} {productCount > 1 && !isShowcase ? `(x${productCount})` : ''}</span>
                            <span>{currency} {basePrice.toFixed(2)}</span>
                        </div>
                        {selectedDistance && (
                            <div className="vc-summary-row">
                                <span>{t('Search Radius')} ({selectedDistance.radius}km) {productCount > 1 ? `(x${productCount})` : ''}</span>
                                <span>{currency} {distancePrice.toFixed(2)}</span>
                            </div>
                        )}
                        <div className="vc-summary-row">
                            <span>{t('VAT (20%)')}</span>
                            <span>{currency} {vat.toFixed(2)}</span>
                        </div>
                        <div className="vc-summary-row total">
                            <span>{t('Total Amount')}</span>
                            <span>{currency} {total.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                <div className="vc-footer">
                    <button className="vc-btn-checkout" onClick={handleCheckout}>
                        {t('Proceed to Payment')}
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VisibilityCart;

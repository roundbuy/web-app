import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { useAuth } from '../../../context/AuthContext';
import { ChevronLeft, AlertCircle, Tag } from 'lucide-react';
import offersService from '../../../services/offersService';
import './OfferHistory.css';

const OfferHistory = () => {
    const { advertisementId } = useParams();
    const { t } = useTranslation();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('all'); // 'all', 'new', 'accepted', 'declined'
    const [offers, setOffers] = useState([]);
    const [advertisement, setAdvertisement] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [processingId, setProcessingId] = useState(null);
    const [isSeller, setIsSeller] = useState(false);

    const fetchOffers = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            console.log(`[OfferHistory] Fetching offers for ad: ${advertisementId}`);
            const response = await offersService.getAdvertisementOffers(advertisementId);
            if (response && response.success) {
                const allOffers = response.offers || [];
                setOffers(allOffers);
                setIsSeller(response.is_owner || false);
                
                if (allOffers.length > 0) {
                    setAdvertisement(allOffers[0].advertisement);
                } else {
                    setAdvertisement(response.advertisement);
                }
            } else {
                setError(response?.message || t('Failed to load offer history'));
            }
        } catch (err) {
            console.error('[OfferHistory] Error fetching offers:', err);
            setError(t('An error occurred while fetching data'));
        } finally {
            setLoading(false);
        }
    }, [advertisementId, t]);

    useEffect(() => {
        if (advertisementId) {
            fetchOffers();
        }
    }, [advertisementId, fetchOffers]);

    const filteredOffers = useMemo(() => {
        if (!offers) return [];
        switch (activeTab) {
            case 'new': return offers.filter(o => o.status === 'pending');
            case 'accepted': return offers.filter(o => o.status === 'accepted');
            case 'declined': return offers.filter(o => o.status === 'rejected');
            default: return offers;
        }
    }, [activeTab, offers]);

    const handleAccept = async (offerId) => {
        if (!window.confirm(t('Are you sure you want to accept this offer?'))) return;
        try {
            setProcessingId(offerId);
            const response = await offersService.acceptOffer(offerId);
            if (response && response.success) {
                alert(t('Offer accepted successfully'));
                fetchOffers();
            } else {
                alert(response?.message || t('Failed to accept offer'));
            }
        } catch (err) {
            console.error('[OfferHistory] Error accepting offer:', err);
        } finally {
            setProcessingId(null);
        }
    };

    const handleDecline = async (offerId) => {
        if (!window.confirm(t('Are you sure you want to decline this offer?'))) return;
        try {
            setProcessingId(offerId);
            const response = await offersService.declineOffer(offerId);
            if (response && response.success) {
                alert(t('Offer declined successfully'));
                fetchOffers();
            } else {
                alert(response?.message || t('Failed to decline offer'));
            }
        } catch (err) {
            console.error('[OfferHistory] Error declining offer:', err);
        } finally {
            setProcessingId(null);
        }
    };

    const getImageUrl = (item) => {
        if (!item) return 'https://via.placeholder.com/100';
        const images = item.images || item.advertisement_images || (item.advertisement && (item.advertisement.images || item.advertisement.advertisement_images));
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
            console.warn('[OfferHistory] Error parsing images', e);
        }
        return 'https://via.placeholder.com/100';
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };

    if (loading) return <div className="oh-loading-state"><div className="ma-spinner"></div></div>;
    
    if (error) return (
        <div className="oh-error-state">
            <AlertCircle size={48} color="#ef4444" />
            <p>{error}</p>
            <button className="ma-btn-retry" onClick={fetchOffers}>{t('Retry')}</button>
        </div>
    );

    const acceptedOffer = offers ? offers.find(o => o.status === 'accepted') : null;
    const showSchedulePickup = !!acceptedOffer;

    return (
        <div className="offer-history-page">
            <div className="oh-header">
                <button className="back-button" onClick={() => navigate('/settings/manage-offers')}>
                    <ChevronLeft size={24} />
                </button>
                <h3>{t('Product Offer History')}</h3>
            </div>

            <div className="oh-tabs">
                {['all', 'new', 'accepted', 'declined'].map(tab => (
                    <button 
                        key={tab}
                        className={`tab-item ${activeTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                    >
                        {t(tab.charAt(0).toUpperCase() + tab.slice(1))}
                    </button>
                ))}
            </div>

            <div className="oh-content">
                {advertisement && (
                    <div className="oh-product-card">
                        <img src={getImageUrl(advertisement)} alt={advertisement.title || 'Product'} className="product-thumb" />
                        <div className="product-meta">
                            <h4 className="product-title">{advertisement.title || t('Product')}</h4>
                            <div className="activity-badge-filled">{t('SELL')}</div>
                            <p className="distance-info">{t('Distance: 1000 m / 25 min walk')}</p>
                        </div>
                    </div>
                )}

                <div className="oh-list">
                    {filteredOffers.length === 0 ? (
                        <div className="empty-history">
                            <Tag size={48} color="#e5e7eb" />
                            <p>{t(`No ${activeTab} offers found`)}</p>
                        </div>
                    ) : (
                        filteredOffers.map(offer => {
                            if (!offer) return null;
                            const isPending = offer.status === 'pending';
                            const isAccepted = offer.status === 'accepted';
                            const isDeclined = offer.status === 'rejected';

                            return (
                                <div key={offer.id} className="history-card">
                                    <div className="card-top">
                                        <span className="offer-date">{formatDate(offer.created_at)}</span>
                                        <div className="offer-main-info">
                                            {isSeller ? (
                                                <p className="offer-msg">
                                                    <strong>{offer.buyer_name || t('Buyer')}</strong> {t('offered')} <strong>{offer.currency_code || '£'} {offer.price}</strong>
                                                </p>
                                            ) : (
                                                <p className="offer-msg">
                                                    {t('You')} <strong>{isAccepted ? t('Accepted') : isDeclined ? t('Declined') : t('Offered')}</strong> {t('the offer')} <strong>{offer.currency_code || '£'} {offer.price}</strong>
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {isSeller && isPending && (
                                        <div className="card-actions">
                                            <button 
                                                className="btn-decline" 
                                                onClick={() => handleDecline(offer.id)}
                                                disabled={processingId === offer.id}
                                            >
                                                {processingId === offer.id ? '...' : t('Decline')}
                                            </button>
                                            <button 
                                                className="btn-accept" 
                                                onClick={() => handleAccept(offer.id)}
                                                disabled={processingId === offer.id}
                                            >
                                                {processingId === offer.id ? '...' : t('Accept')}
                                            </button>
                                        </div>
                                    )}

                                    {!isSeller && (
                                        <div className={`status-text ${offer.status}`}>
                                            {offer.status === 'pending' && <span>{t('Pending')}</span>}
                                            {offer.status === 'accepted' && <span>{t('Accepted')}</span>}
                                            {offer.status === 'rejected' && <span>{t('Declined')}</span>}
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>

                <div className="oh-footer">
                    {showSchedulePickup && (
                        <button 
                            className="btn-primary schedule-btn" 
                            onClick={() => navigate(`/settings/schedule-pickup/${advertisementId}`)}
                        >
                            {t('Schedule a Pick Up')}
                        </button>
                    )}
                    {!isSeller && !acceptedOffer && (
                        <button className="btn-primary make-offer-btn" onClick={() => navigate(`/advertisement/${advertisementId}`)}>
                            {t('Make an offer')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OfferHistory;

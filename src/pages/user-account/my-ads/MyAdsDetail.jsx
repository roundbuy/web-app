import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { 
    ChevronLeft, ChevronRight, MapPin, ToggleLeft, ToggleRight, 
    Trash2, Eye, Heart, MousePointer2, MessageSquare, 
    Share2, AlertCircle, CheckCircle2, TrendingUp, Camera, Search, ShieldAlert 
} from 'lucide-react';
import advertisementService from '../../../services/advertisementService';
import './MyAdsDetail.css';

const MyAdsDetail = () => {
    const { id } = useParams();
    const { t } = useTranslation();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('modify'); // modify, statistics
    const [ad, setAd] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [updating, setUpdating] = useState(false);
    const [removeReason, setRemoveReason] = useState('');

    useEffect(() => {
        const fetchAdDetails = async () => {
            try {
                setLoading(true);
                const response = await advertisementService.getMyAdvertisement(id);
                if (response.success) {
                    setAd(response.data.advertisement);
                } else {
                    setError(response.message || t('Failed to load advertisement details'));
                }
            } catch (err) {
                console.error('Error fetching ad details:', err);
                setError(t('An error occurred while fetching details'));
            } finally {
                setLoading(false);
            }
        };

        fetchAdDetails();
    }, [id, t]);

    const handleToggleStatus = async () => {
        if (!ad) return;
        try {
            setUpdating(true);
            const newStatus = ad.status === 'published' ? 'draft' : 'published';
            const response = await advertisementService.updateAdvertisement(ad.id, { 
                status: newStatus 
            });
            if (response.success) {
                setAd({ ...ad, status: newStatus });
            }
        } catch (err) {
            console.error('Error toggling status:', err);
        } finally {
            setUpdating(false);
        }
    };

    const handleRemoveAd = async () => {
        if (!removeReason) return;
        if (!window.confirm(t('Are you sure you want to remove this listing?'))) return;

        try {
            setUpdating(true);
            const response = await advertisementService.deleteAdvertisement(ad.id);
            if (response.success) {
                navigate('/settings/my-ads');
            }
        } catch (err) {
            console.error('Error removing ad:', err);
        } finally {
            setUpdating(false);
        }
    };

    const getImageUrl = (images) => {
        if (!images) return 'https://via.placeholder.com/300';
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
        return 'https://via.placeholder.com/300';
    };

    if (loading) return <div className="mad-loading"><div className="ma-spinner"></div></div>;
    if (error) return <div className="mad-error"><AlertCircle /> <p>{error}</p><button onClick={() => navigate(-1)}>{t('common.go_back', 'Go Back')}</button></div>;
    if (!ad) return <div className="mad-error"><p>{t('Listing not found')}</p></div>;

    return (
        <div className="my-ads-detail-container">
            <div className="mad-header">
                <button className="mad-back-btn" onClick={() => navigate('/settings/my-ads')}>
                    <ChevronLeft size={24} />
                    <span>{t('account.my_ads', 'My Listings')}</span>
                </button>
                <div className="mad-tabs">
                    <button 
                        className={`mad-tab ${activeTab === 'modify' ? 'active' : ''}`}
                        onClick={() => setActiveTab('modify')}
                    >
                        {t('Modify Listing')}
                    </button>
                    <button 
                        className={`mad-tab ${activeTab === 'statistics' ? 'active' : ''}`}
                        onClick={() => setActiveTab('statistics')}
                    >
                        {t('Listing Statistics')}
                    </button>
                </div>
            </div>

            <div className="mad-content">
                {activeTab === 'modify' ? (
                    <div className="mad-modify-tab">
                        <div className="mad-ad-preview-card">
                            <div className="mad-ad-image" style={{ backgroundImage: `url(${getImageUrl(ad.images)})` }}></div>
                            <div className="mad-ad-main-info">
                                <h2 className="mad-ad-title">{ad.title}</h2>
                                <p className="mad-ad-price">{ad.currency} {ad.price}</p>
                                <div className="mad-ad-meta">
                                    <span className={`ma-status-badge status-${ad.status}`}>{ad.status}</span>
                                    <span className="mad-ad-date">{new Date(ad.created_at).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>

                        <div className="mad-options-section">
                            <div className="mad-option-item" onClick={() => navigate(`/settings/my-ads/${id}/locations`, { state: { adData: ad } })}>
                                <div className="mad-option-info">
                                    <MapPin size={20} color="#6b7280" />
                                    <div className="mad-option-text">
                                        <h4>{t('Displayed Locations')}</h4>
                                        <p>{ad.locations?.map(l => l.name).join(', ') || t('No locations set')}</p>
                                    </div>
                                </div>
                                <span className="mad-option-action-text">{t('Manage')}</span>
                            </div>

                            <div className="mad-option-item" onClick={handleToggleStatus}>
                                <div className="mad-option-info">
                                    {ad.status === 'published' ? <ToggleRight size={24} color="#10b981" /> : <ToggleLeft size={24} color="#6b7280" />}
                                    <div className="mad-option-text">
                                        <h4>{t('Listing Status')}</h4>
                                        <p>{ad.status === 'published' ? t('Currently Active') : t('Currently Inactive')}</p>
                                    </div>
                                </div>
                                <span className={`mad-status-toggle-btn ${ad.status === 'published' ? 'active' : ''}`}>
                                    {updating ? '...' : (ad.status === 'published' ? t('Published') : t('Inactivate'))}
                                </span>
                            </div>

                            <button className="mad-btn-full mad-btn-edit" onClick={() => navigate(`/edit-product/${id}`)}>
                                {t('Modify Listing')}
                            </button>
                        </div>

                        <div className="mad-remove-section">
                            <h3>{t('Remove a Listing')}</h3>
                            <p className="mad-remove-subtitle">{t('Why do you want to remove your listing?')}</p>
                            
                            <div className="mad-reasons-list">
                                {[
                                    { id: 'sold_roundbuy', label: t('Listing sold on RoundBuy') },
                                    { id: 'sold_elsewhere', label: t('Listing sold elsewhere') },
                                    { id: 'no_longer_selling', label: t('I\'m no longer selling') },
                                    { id: 'duplicate', label: t('Duplicate listing') },
                                    { id: 'other', label: t('Other') }
                                ].map(reason => (
                                    <label key={reason.id} className="mad-reason-item">
                                        <input 
                                            type="radio" 
                                            name="removeReason" 
                                            value={reason.id}
                                            checked={removeReason === reason.id}
                                            onChange={(e) => setRemoveReason(e.target.value)}
                                        />
                                        <span>{reason.label}</span>
                                    </label>
                                ))}
                            </div>

                            <button 
                                className="mad-btn-full mad-btn-remove" 
                                disabled={!removeReason || updating}
                                onClick={handleRemoveAd}
                            >
                                <Trash2 size={18} />
                                {t('Remove Listing')}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="mad-stats-tab">
                        <div className="mad-stats-header">
                            <h3>{t('Listing Statistics')}</h3>
                            <button className="stats-info-link">{t('Learn more about Statistics')}</button>
                        </div>
                        
                        <div className="mad-stats-grid">
                            <div className="mad-stat-card">
                                <Heart size={24} color="#ef4444" />
                                <div className="mad-stat-value">{ad.favorites_count || 0}</div>
                                <div className="mad-stat-label">{t('Favourites')}</div>
                            </div>
                            <div className="mad-stat-card">
                                <Eye size={24} color="#3b82f6" />
                                <div className="mad-stat-value">{ad.views_count || 0}</div>
                                <div className="mad-stat-label">{t('Views')}</div>
                            </div>
                            <div className="mad-stat-card">
                                <MousePointer2 size={24} color="#f59e0b" />
                                <div className="mad-stat-value">{ad.clicks_count || 0}</div>
                                <div className="mad-stat-label">{t('Clicks')}</div>
                            </div>
                            <div className="mad-stat-card">
                                <MessageSquare size={24} color="#8b5cf6" />
                                <div className="mad-stat-value">{ad.contacts_count || 0}</div>
                                <div className="mad-stat-label">{t('Contacts')}</div>
                            </div>
                        </div>

                        <div className="mad-tips-section">
                            <h3 className="mad-tips-title">{t('How to get more interested Buyers?')}</h3>
                            
                            <div className="mad-tips-list">
                                <div className="mad-tip-item no-hover">
                                    <div className="mad-tip-icon images"><Camera size={20} /></div>
                                    <div className="mad-tip-content">
                                        <p>{t('Images: make sure you have 3 well taken images')}</p>
                                    </div>
                                </div>
                                <div className="mad-tip-item" onClick={() => navigate('/settings/visibility-boosts')}>
                                    <div className="mad-tip-icon boosts"><TrendingUp size={20} /></div>
                                    <div className="mad-tip-content">
                                        <p>{t('Boosts: make sure to buy visibility boost to get views')}</p>
                                    </div>
                                    <ChevronRight size={18} color="#9ca3af" />
                                </div>
                                <div className="mad-tip-item no-hover">
                                    <div className="mad-tip-icon keywords"><Search size={20} /></div>
                                    <div className="mad-tip-content">
                                        <p>{t('Keywords: choose such as used by potential buyers')}</p>
                                    </div>
                                </div>
                            </div>

                            <button className="safety-disclaimer-btn">
                                <ShieldAlert size={18} color="#ef4444" />
                                <span>{t('Safety Disclaimers')}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyAdsDetail;

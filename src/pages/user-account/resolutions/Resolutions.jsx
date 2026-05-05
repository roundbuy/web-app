import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { 
    HelpCircle, Shield, AlertTriangle, FileText, Repeat, 
    AlertCircle, Inbox, Plus, Info, ChevronRight, MessageSquare,
    Clock, RefreshCw
} from 'lucide-react';
import supportService from '../../../services/supportService';
import disputeService from '../../../services/disputeService';
import claimService from '../../../services/claimService';
import './Resolutions.css';

const Resolutions = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    
    // Main Tabs: My Support | Resolution Center
    const [mainTab, setMainTab] = useState('support');
    
    // Sub-tabs for Support
    const [supportSubTab, setSupportSubTab] = useState('all');
    
    // Sub-tabs for Resolution Center (simplified to match mobile)
    const [resTab, setResTab] = useState('issue'); // 'issue', 'dispute', 'claim'
    
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [supportData, setSupportData] = useState([]);
    const [resolutionData, setResolutionData] = useState({ issue: [], dispute: [], claim: [] });
    const [error, setError] = useState(null);

    const loadData = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);
            
            setError(null);
            
            if (mainTab === 'support') {
                let response;
                switch (supportSubTab) {
                    case 'deleted': response = await supportService.getDeletedAds(); break;
                    case 'appeals': response = await supportService.getAdAppeals(); break;
                    case 'tickets': response = await supportService.getUserTickets(); break;
                    default: response = await supportService.getAllSupport();
                }
                setSupportData(response?.data || []);
            } else {
                // Use consolidated inbox API for Resolution Center
                const response = await disputeService.getAllResolution();
                if (response?.success) {
                    setResolutionData(response.data);
                }
            }
        } catch (err) {
            console.error('Error loading resolution data:', err);
            setError(t('Failed to load data'));
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [mainTab, supportSubTab, t]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const getImageUrl = (path) => {
        if (!path) return null;
        if (path.startsWith('http')) return path;
        const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        return `${baseUrl}/${path.replace(/^\//, '')}`;
    };

    const renderSupportItem = (item, index) => {
        const title = item.title || item.ticket_number || t('Support Item');
        const description = item.description || item.subject || t('No description available');
        const time = item.time || item.created_at || '';
        const id = item.id || item.ticket_id || index;
        
        let type = supportSubTab;
        if (type === 'all') type = item.type || 'support';

        const handleNavigate = () => {
            if (type === 'tickets' || type === 'ticket') navigate(`/settings/resolutions/ticket/${id}`);
            else navigate(`/settings/resolutions/issue/${id}`); 
        };

        return (
            <div key={`support-${id}`} className="res-item" onClick={handleNavigate}>
                <div className="res-item-icon-wrapper">
                    <HelpCircle size={24} color="#6b7280" />
                </div>
                <div className="res-item-content">
                    <div className="res-item-header">
                        <h4 className="res-item-title">{title}</h4>
                        {time && <span className="res-item-time">{time}</span>}
                    </div>
                    <p className="res-item-desc">{description}</p>
                </div>
                <ChevronRight size={18} color="#9ca3af" />
            </div>
        );
    };

    const renderResolutionItem = (item) => {
        const type = item.type || resTab; // issue, dispute, claim
        const id = item.ref_id;
        const title = item.ad_title || item.product_name || `An ${type.charAt(0).toUpperCase() + type.slice(1)}`;
        const subtitle = item.message || item.last_message || item.issue_description || item.problem_description || '';
        const time = item.created_at ? new Date(item.created_at).toLocaleDateString() : '';
        const status = item.status || 'pending';
        
        // Define status pill colors (matching mobile logic)
        const getStatusDotColor = (s) => {
            if (!s) return '#f59e0b';
            switch (s.toLowerCase()) {
                case 'settled':
                case 'resolved':
                case 'accepted': return '#00C853';
                case 'negotiating':
                case 'negotiation': return '#3b82f6';
                case 'rejected':
                case 'declined': return '#ef4444';
                case 'under_review': return '#4169E1';
                default: return '#f59e0b';
            }
        };

        const getStatusLabel = (s) => {
            if (!s) return t('Pending');
            const labels = {
                under_review: t('Under Review'),
                seller_responded: t('Seller Responded'),
                negotiating: t('Negotiating'),
                settled: t('Settled'),
                resolved: t('Resolved'),
                open: t('Open'),
                pending: t('Pending'),
                accepted: t('Accepted'),
                rejected: t('Rejected'),
                escalated: t('Escalated'),
                closed: t('Closed')
            };
            return labels[s.toLowerCase()] || s.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        };

        const handleNavigate = () => {
            navigate(`/settings/resolutions/${type}/${id}`);
        };

        return (
            <div key={`${type}-${id}`} className="res-item" onClick={handleNavigate}>
                <div className="res-item-image-container">
                    <img 
                        src={getImageUrl(item.ad_image)} 
                        alt={title} 
                        className="res-item-product-img"
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/64'; }}
                    />
                    <div className="res-item-avatar-container">
                        <img 
                            src={getImageUrl(item.actor_avatar || item.other_party_avatar)} 
                            alt="User" 
                            className="res-item-avatar"
                            onError={(e) => { e.target.src = 'https://via.placeholder.com/28'; }}
                        />
                    </div>
                </div>

                <div className="res-item-content">
                    <div className="res-item-top">
                        <div className={`res-type-badge ${type}`}>
                            {type === 'issue' && <AlertCircle size={10} />}
                            {type === 'dispute' && <FileText size={10} />}
                            {type === 'claim' && <Shield size={10} />}
                            <span>{type.toUpperCase()}</span>
                        </div>
                        <span className="res-item-time">{time}</span>
                    </div>

                    <h4 className="res-item-title">{title}</h4>
                    <p className="res-item-snippet">{subtitle}</p>

                    <div className="res-item-bottom">
                        <div className="res-status-pill">
                            <div className="status-dot" style={{ backgroundColor: getStatusDotColor(status) }}></div>
                            <span className="res-status-text" style={{ color: getStatusDotColor(status) }}>
                                {getStatusLabel(status)}
                            </span>
                        </div>
                        <span className="res-view-details">{item.action_text || t('View Details')}</span>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="resolutions-page">
            <div className="res-main-tabs">
                <button 
                    className={`res-main-tab ${mainTab === 'support' ? 'active' : ''}`}
                    onClick={() => { setMainTab('support'); }}
                >
                    <HelpCircle size={18} />
                    <span>{t('My Support')}</span>
                </button>
                <button 
                    className={`res-main-tab ${mainTab === 'resolution' ? 'active' : ''}`}
                    onClick={() => { setMainTab('resolution'); }}
                >
                    <Shield size={18} />
                    <span>{t('Resolution Center')}</span>
                </button>
            </div>

            <div className="res-sub-tabs-scroll">
                <div className="res-sub-tabs">
                    {mainTab === 'support' ? (
                        <>
                            <button className={`res-sub-tab ${supportSubTab === 'all' ? 'active' : ''}`} onClick={() => setSupportSubTab('all')}>{t('All')}</button>
                            <button className={`res-sub-tab ${supportSubTab === 'deleted' ? 'active' : ''}`} onClick={() => setSupportSubTab('deleted')}>{t('Deleted Ads')}</button>
                            <button className={`res-sub-tab ${supportSubTab === 'appeals' ? 'active' : ''}`} onClick={() => setSupportSubTab('appeals')}>{t('Ads Appeals')}</button>
                            <button className={`res-sub-tab ${supportSubTab === 'tickets' ? 'active' : ''}`} onClick={() => setSupportSubTab('tickets')}>{t('Tickets')}</button>
                        </>
                    ) : (
                        ['issue', 'dispute', 'claim'].map(tab => (
                            <button 
                                key={tab}
                                className={`res-sub-tab ${resTab === tab ? 'active' : ''}`} 
                                onClick={() => setResTab(tab)}
                            >
                                {t(tab.charAt(0).toUpperCase() + tab.slice(1))} ({resolutionData[tab]?.length || 0})
                            </button>
                        ))
                    )}
                </div>
            </div>

            <div className="res-content">
                {loading && !refreshing ? (
                    <div className="ma-loading-state"><div className="ma-spinner"></div></div>
                ) : (
                    <div className="res-list">
                        {mainTab === 'support' ? (
                            supportData.length > 0 ? (
                                supportData.map((item, idx) => renderSupportItem(item, idx))
                            ) : (
                                <div className="res-empty">
                                    <Inbox size={64} color="#d1d5db" strokeWidth={1} />
                                    <p>{t('No support items found')}</p>
                                </div>
                            )
                        ) : (
                            resolutionData[resTab]?.length > 0 ? (
                                resolutionData[resTab].map((item) => renderResolutionItem(item))
                            ) : (
                                <div className="res-empty">
                                    <Inbox size={64} color="#d1d5db" strokeWidth={1} />
                                    <p>{t('No resolution items found')}</p>
                                </div>
                            )
                        )}
                    </div>
                )}
            </div>

            <button 
                className="res-fab" 
                title={t('Create New')}
                onClick={() => navigate('/settings/resolutions/create')}
            >
                <Plus size={24} />
            </button>

            <div className="res-footer-info">
                <Info size={16} />
                <p>
                    {t('More information on Deleted ads,')} <a href="#">{t('click here')}</a>
                </p>
            </div>
        </div>
    );
};

export default Resolutions;

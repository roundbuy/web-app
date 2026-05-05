import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { 
    ChevronLeft, Shield, Flag, ChevronRight, CheckCircle, 
    XCircle, Info, Clock, User, AlertCircle, FileText,
    Handshake, MessageSquare
} from 'lucide-react';
import claimService from '../../../services/claimService';
import './ClaimDetail.css';

const ClaimDetail = () => {
    const { t } = useTranslation();
    const { id: claimId } = useParams();
    const navigate = useNavigate();

    const [claim, setClaim] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentUserId, setCurrentUserId] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);

    // Negotiation state
    const [suggestionText, setSuggestionText] = useState('');
    const [ackChecked, setAckChecked] = useState(false);

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            const user = JSON.parse(userData);
            setCurrentUserId(user.id);
        }
        loadClaimDetails();
    }, [claimId]);

    const loadClaimDetails = async () => {
        try {
            setLoading(true);
            const response = await claimService.getClaimById(claimId);
            if (response.success || response.data) {
                setClaim(response.data || response);
            }
        } catch (error) {
            console.error('Load claim details error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleNegotiationDecision = async (decision) => {
        if (!ackChecked && isNegotiating && (claim.buyer_suggestion && claim.seller_suggestion)) {
            alert(t('Please confirm you have read the Resolution Recommendation'));
            return;
        }

        setActionLoading(true);
        try {
            await claimService.submitNegotiationDecision(claimId, decision);
            alert(t('Decision submitted successfully'));
            loadClaimDetails();
        } catch (error) {
            alert(t('Failed to submit decision'));
        } finally {
            setActionLoading(false);
        }
    };

    const handleSendSuggestion = async () => {
        if (!suggestionText.trim()) return;
        setActionLoading(true);
        try {
            await claimService.submitNegotiationSuggestion(claimId, suggestionText.trim());
            setSuggestionText('');
            loadClaimDetails();
        } catch (error) {
            alert(t('Failed to send suggestion'));
        } finally {
            setActionLoading(false);
        }
    };

    const handleCloseClaim = async () => {
        if (!window.confirm(t('Are you sure you want to close this claim?'))) return;
        setActionLoading(true);
        try {
            await claimService.closeClaim(claimId);
            alert(t('Claim closed successfully'));
            navigate('/settings/resolutions');
        } catch (error) {
            alert(t('Failed to close claim'));
        } finally {
            setActionLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const formatFullDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return '#f59e0b';
            case 'under_review': return '#3b82f6';
            case 'resolved': return '#10b981';
            case 'closed': return '#6b7280';
            default: return '#6b7280';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'pending': return t('Pending Review');
            case 'under_review': return t('Under Review');
            case 'resolved': return t('Resolved');
            case 'closed': return t('Closed');
            default: return status;
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'urgent': return '#ef4444';
            case 'high': return '#f97316';
            case 'medium': return '#fbbf24';
            case 'low': return '#34d399';
            default: return '#9ca3af';
        }
    };

    if (loading) {
        return <div className="ma-loading-state"><div className="ma-spinner"></div></div>;
    }

    if (!claim) {
        return (
            <div className="claim-error">
                <AlertCircle size={48} color="#ef4444" />
                <h3>{t('Claim not found')}</h3>
                <button onClick={() => navigate(-1)}>{t('Go Back')}</button>
            </div>
        );
    }

    const isBuyer = currentUserId && (claim.user_id === currentUserId || claim.buyer_id === currentUserId);
    const isSeller = currentUserId && (claim.seller_id === currentUserId);

    const sellerDecision = claim.seller_decision;   // null | 'accept' | 'decline' | 'negotiate'
    const hasSellerResponded = !!sellerDecision;
    const isAccept = sellerDecision === 'accept';
    const isNegotiate = sellerDecision === 'negotiate';
    const isDecline = sellerDecision === 'decline';
    const isNegotiating = claim.status === 'negotiating';

    const buyerSugg = claim.buyer_suggestion;
    const sellerSugg = claim.seller_suggestion;
    const bothSuggest = !!(buyerSugg && sellerSugg);
    const mySugg = isBuyer ? buyerSugg : sellerSugg;

    const negBuyerDec = claim.negotiation_buyer_decision;
    const negSellerDec = claim.negotiation_seller_decision;
    const isSettled = claim.status === 'settled' || (negBuyerDec === 'accept' && negSellerDec === 'accept');
    
    // Check if current user needs to make a decision
    const showDecisionActions = isNegotiating && (
        (isSeller && !negSellerDec) || 
        (isBuyer && !negBuyerDec)
    );

    const getStatusConfig = (status) => {
        switch (status) {
            case 'settled':
            case 'resolved': return { color: '#00C853', label: t('Resolved'), icon: <CheckCircle size={32} /> };
            case 'pending': return { color: '#FFA500', label: t('Pending Review'), icon: <Clock size={32} /> };
            case 'under_review': return { color: '#4169E1', label: t('Under Review'), icon: <Shield size={32} /> };
            case 'negotiating': return { color: '#9370DB', label: t('Negotiating'), icon: <User size={32} /> };
            default: return { color: '#6b7280', label: status, icon: <Info size={32} /> };
        }
    };

    const statusConfig = getStatusConfig(claim.status);

    const ResolutionStepper = ({ currentStage }) => {
        const stages = [
            { id: 'issue', label: t('Issue'), icon: <AlertCircle size={14} /> },
            { id: 'dispute', label: t('Dispute'), icon: <FileText size={14} /> },
            { id: 'claim', label: t('Claim'), icon: <Shield size={14} /> }
        ];

        return (
            <div className="res-stepper">
                {stages.map((stage, index) => (
                    <React.Fragment key={stage.id}>
                        <div className={`step ${stage.id === currentStage ? 'active' : ''} ${index < stages.findIndex(s => s.id === currentStage) ? 'completed' : ''}`}>
                            <div className="step-icon">{stage.icon}</div>
                            <span className="step-label">{stage.label}</span>
                        </div>
                        {index < stages.length - 1 && <div className="step-connector" />}
                    </React.Fragment>
                ))}
            </div>
        );
    };

    const PartyProfile = ({ role, name, avatar, isMe }) => (
        <div className="party-profile-card">
            <div className="profile-avatar-wrapper">
                {avatar ? (
                    <img src={getImageUrl(avatar)} alt={name} className="profile-avatar" />
                ) : (
                    <div className="profile-avatar-placeholder"><User size={24} /></div>
                )}
                <div className={`role-badge ${role.toLowerCase()}`}>{t(role)}</div>
            </div>
            <div className="profile-info">
                <span className="profile-name">{isMe ? `${name} (${t('You')})` : name}</span>
            </div>
        </div>
    );

    const RecentActivity = () => {
        const activities = [
            { id: 'created', type: 'info', title: t('Claim Created'), time: formatDate(claim.created_at), icon: <Clock size={16} /> }
        ];

        if (claim.seller_decision) {
            activities.push({ 
                id: 'responded', 
                type: 'success', 
                title: t('Seller Responded'), 
                time: formatDate(claim.updated_at), 
                icon: <Flag size={16} /> 
            });
        }

        if (claim.status === 'negotiating') {
            activities.push({ 
                id: 'negotiating', 
                type: 'warning', 
                title: t('Negotiation Started'), 
                time: t('Ongoing'), 
                icon: <Handshake size={16} /> 
            });
        }

        if (isSettled) {
            activities.push({ 
                id: 'settled', 
                type: 'success', 
                title: t('Agreement Reached'), 
                time: formatDate(claim.updated_at), 
                icon: <CheckCircle size={16} /> 
            });
        }

        return (
            <div className="activity-timeline-glass">
                <h4 className="section-title-caps">{t('Recent Activity')}</h4>
                <div className="timeline-items">
                    {activities.reverse().map((act) => (
                        <div key={act.id} className="timeline-item">
                            <div className={`timeline-icon-dot ${act.type}`}>{act.icon}</div>
                            <div className="timeline-content">
                                <span className="timeline-title">{act.title}</span>
                                <span className="timeline-time">{act.time}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const getImageUrl = (path) => {
        if (!path) return null;
        if (path.startsWith('http')) return path;
        return `${process.env.REACT_APP_API_URL || 'http://localhost:5001'}/uploads/${path}`;
    };

    return (
        <div className="claim-detail-page">
            {/* Header */}
            <div className="claim-header">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                </button>
                <h3>{isSettled ? t('Settled Claim') : t('Claim')} #{claim.claim_number}</h3>
                <div className="header-spacer" />
            </div>

            {/* Guideline Banner (Parity with Mobile) */}
            <div className="guideline-banner-premium" onClick={() => navigate('/settings/resolutions/guidelines/dispute')}>
                <div className="guideline-content">
                    <span className="guideline-text-caps">{t('ROUNDBUY DISPUTE GUIDELINES & RES. RECOMMENDATION')}</span>
                    <Info size={18} />
                </div>
            </div>

            <div className="claim-content">
                {/* Visual Progress Stepper */}
                <ResolutionStepper currentStage="claim" />

                {/* Status Banner */}
                <div className="status-banner-premium" style={{ borderLeft: `4px solid ${statusConfig.color}` }}>
                    <div className="banner-icon-bg">
                        {statusConfig.icon}
                    </div>
                    <div className="banner-text-premium">
                        <h4>{statusConfig.label}</h4>
                        <p>{t('Case #')}{claim.claim_number}</p>
                    </div>
                </div>

                {/* Party Profiles (Social Dynamism) */}
                <div className="parties-container">
                    <PartyProfile 
                        role="ISSUER" 
                        name={claim.buyer_name || 'Buyer'} 
                        avatar={claim.buyer_avatar}
                        isMe={isBuyer}
                    />
                    <div className="parties-vs">
                        <div className="vs-line"></div>
                        <span className="vs-text">VS</span>
                        <div className="vs-line"></div>
                    </div>
                    <PartyProfile 
                        role="RESPONDENT" 
                        name={claim.seller_name || 'Seller'} 
                        avatar={claim.seller_avatar}
                        isMe={isSeller}
                    />
                </div>

                {/* Dynamic Activity Timeline */}
                <RecentActivity />

                {/* Info Card Summary */}
                <div className="glass-card mb-20">
                    <div className="info-row">
                        <span className="info-label">{t('Product:')}</span>
                        <span className="info-value-bold">{claim.ad_title || 'N/A'}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">{t('Created on:')}</span>
                        <span className="info-value">{formatDate(claim.created_at)}</span>
                    </div>
                </div>

                {/* Decision Display (Two-row layout) */}
                {(hasSellerResponded || isSettled || isNegotiating) && (
                    <div className="decision-group">
                        <h4 className="section-title-caps">{t("DECISIONS BY SELLER AND BUYER")}</h4>
                        
                        {/* Seller Row */}
                        <div className="decision-row">
                            <span className="decision-label">{t('SELLER')}:</span>
                            <span className={`decision-value ${negSellerDec === 'accept' || isSettled ? 'accepted' : ''}`}>
                                {negSellerDec === 'accept' || isSettled ? t('I Accept the negotiated resolution!') : 
                                 negSellerDec === 'decline' ? t('I decline the negotiated resolution!') : 
                                 t('Awaiting seller decision...')}
                            </span>
                            <div className={`checkbox-ui sm ${negSellerDec === 'accept' || isSettled ? 'checked' : ''}`}>
                                {(negSellerDec === 'accept' || isSettled) && <CheckCircle size={14} />}
                            </div>
                        </div>

                        {/* Buyer Row */}
                        <div className="decision-row">
                            <span className="decision-label">{t('BUYER')}:</span>
                            <span className={`decision-value ${negBuyerDec === 'accept' || isSettled ? 'accepted' : ''}`}>
                                {negBuyerDec === 'accept' || isSettled ? t('I Accept the negotiated resolution!') : 
                                 negBuyerDec === 'decline' ? t('I decline the negotiated resolution!') : 
                                 t('Awaiting buyer decision...')}
                            </span>
                            <div className={`checkbox-ui sm ${negBuyerDec === 'accept' || isSettled ? 'checked' : ''}`}>
                                {(negBuyerDec === 'accept' || isSettled) && <CheckCircle size={14} />}
                            </div>
                        </div>

                        {/* Suggestions Display */}
                        {(claim.buyer_suggestion || claim.seller_suggestion) && (
                            <div className="suggestions-display-box">
                                {claim.buyer_suggestion && (
                                    <div className="suggestion-item">
                                        <span className="suggestion-author">{t("Buyer's Suggestion:")}</span>
                                        <p className="suggestion-text">{claim.buyer_suggestion}</p>
                                    </div>
                                )}
                                {claim.seller_suggestion && (
                                    <div className="suggestion-item">
                                        <span className="suggestion-author">{t("Seller's Suggestion:")}</span>
                                        <p className="suggestion-text">{claim.seller_suggestion}</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Resolution Recommendation Acknowledgment */}
                        {isNegotiating && claim.buyer_suggestion && claim.seller_suggestion && (
                            <div className="ack-section-premium">
                                <label className={`ack-checkbox-row ${ackChecked ? 'active' : ''}`}>
                                    <div className="checkbox-ui sm" onClick={() => setAckChecked(!ackChecked)}>
                                        {ackChecked && <CheckCircle size={14} />}
                                    </div>
                                    <span className="ack-text">
                                        {t('I confirm I have read the Resolution Recommendation and made my decision after carefully weighing the best resolution, which is fair for both of the parties.')}
                                    </span>
                                </label>
                            </div>
                        )}

                        {/* Action Buttons for Negotiation */}
                        {showDecisionActions && (
                            <div className="decision-actions-row">
                                <button 
                                    className="decision-btn accept" 
                                    onClick={() => handleNegotiationDecision('accept')}
                                    disabled={actionLoading}
                                >
                                    {t('Accept')}
                                </button>
                                <button 
                                    className="decision-btn decline" 
                                    onClick={() => handleNegotiationDecision('decline')}
                                    disabled={actionLoading}
                                >
                                    {t('Decline')}
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Negotiation Suggestion Form */}
                {isNegotiating && !((isBuyer && claim.buyer_suggestion) || (isSeller && claim.seller_suggestion)) && (
                    <div className="claim-section suggestion-input-section">
                        <h4 className="section-title-caps">{isBuyer ? t("BUYER'S SUGGESTION") : t("SELLER'S SUGGESTION")}</h4>
                        <p className="section-hint">{t('Describe your proposed settlement:')}</p>
                        <textarea 
                            className="response-textarea"
                            placeholder={t('Enter your suggestion...')}
                            value={suggestionText}
                            onChange={(e) => setSuggestionText(e.target.value)}
                        />
                        <button 
                            className="btn-primary btn-full mt-10" 
                            onClick={handleSendSuggestion}
                            disabled={actionLoading || !suggestionText.trim()}
                        >
                            {actionLoading ? t('Sending...') : t('Give Suggestion')}
                        </button>
                    </div>
                )}

                {/* Buyer's Claim Section */}
                <div className="claim-section">
                    <h4 className="section-title-caps">{t("BUYER'S CLAIM")}</h4>
                    <div className="evidence-actions-premium">
                        <button className="view-evidence-link" onClick={() => {}}>
                            <Flag size={18} />
                            <span>{t('View Claim & Demand')}</span>
                            <ChevronRight size={16} className="ml-auto" />
                        </button>
                        <button className="view-evidence-link" onClick={() => {}}>
                            <Shield size={18} />
                            <span>{t('View Uploaded evidence')}</span>
                            <ChevronRight size={16} className="ml-auto" />
                        </button>
                    </div>
                </div>

                {/* Seller response form (if not responded) */}
                {isSeller && !hasResponded && (
                    <div className="seller-response-form">
                        <h4 className="section-title-caps">{t("SELLER'S DEFENCE")}</h4>
                        <p className="section-hint">{t('Response to the Claim:')}</p>
                        <textarea 
                            className="response-textarea"
                            placeholder={t('Enter your response...')}
                            // ... states
                        />
                        {/* Decision options radio ... */}
                    </div>
                )}

                {/* Status messages for negotiation ... */}
                {isSettled && (
                    <div className="status-block settled">
                        <CheckCircle size={24} color="#00C853" />
                        <h4 className="status-green-bold">{t('The Claim has been settled successfully!')}</h4>
                        <p className="status-green-small">{t("Buyer's Fee will be returned in 2-4 days to Buyer.")}</p>
                        <button className="btn-outline btn-full mt-10" onClick={handleCloseClaim}>
                            {t('Close Claim')}
                        </button>
                    </div>
                )}

                {/* Footer Info */}
                <div className="claim-footer-hint">
                    <p>{t('More information on Claims,')} <a href="#">{t('click here')}</a></p>
                    <Info size={18} color="#6b7280" />
                </div>
            </div>
        </div>
    );
};

export default ClaimDetail;

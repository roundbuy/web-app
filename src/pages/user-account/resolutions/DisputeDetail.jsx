import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { useAuth } from '../../../context/AuthContext';
import { 
    ChevronLeft, Clipboard, CheckCircle, Info, Send, 
    XCircle, AlertTriangle, FileText, ExternalLink,
    Clock, Handshake, AlertCircle, Shield, User,
    MessageSquare, ChevronRight
} from 'lucide-react';
import disputeService from '../../../services/disputeService';
import './DisputeDetail.css';

const DisputeDetail = () => {
    const { t } = useTranslation();
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [loading, setLoading] = useState(true);
    const [dispute, setDispute] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    
    // Seller response states
    const [sellerResponse, setSellerResponse] = useState('');
    const [sellerDecision, setSellerDecision] = useState(null); // 'accept' or 'decline'

    // Negotiation state
    const [suggestionText, setSuggestionText] = useState('');
    const [ackChecked, setAckChecked] = useState(false);

    useEffect(() => {
        loadDisputeDetails();
    }, [id]);

    const loadDisputeDetails = async () => {
        try {
            setLoading(true);
            const response = await disputeService.getDisputeById(id);
            if (response && (response.success || response.data)) {
                const data = response.data || response;
                setDispute(data);
                
                // Pre-fill seller response if exists
                if (data.seller_response) {
                    setSellerResponse(data.seller_response);
                }
                if (data.seller_decision) {
                    setSellerDecision(data.seller_decision);
                }
            }
        } catch (error) {
            console.error('Load dispute error:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        
        if (diffHours < 1) return t('Just now');
        if (diffHours < 24) return `${diffHours}${t('h ago')}`;
        
        const diffDays = Math.floor(diffHours / 24);
        if (diffDays === 1) return t('Yesterday');
        if (diffDays < 7) return `${diffDays}${t('d ago')}`;
        
        return date.toLocaleDateString();
    };

    const handleSendResponse = async () => {
        if (!sellerResponse.trim()) {
            alert(t('Please enter your response'));
            return;
        }
        if (!sellerDecision) {
            alert(t('Please select your decision'));
            return;
        }

        setActionLoading(true);
        try {
            await disputeService.sendSellerResponse(id, {
                response: sellerResponse,
                decision: sellerDecision,
            });
            alert(t('Response sent to buyer'));
            loadDisputeDetails();
        } catch (error) {
            alert(t('Failed to send response'));
        } finally {
            setActionLoading(false);
        }
    };

    const handleNegotiationDecision = async (decision) => {
        if (!ackChecked && isNegotiating && (dispute.buyer_suggestion && dispute.seller_suggestion)) {
            alert(t('Please confirm you have read the Resolution Recommendation'));
            return;
        }

        setActionLoading(true);
        try {
            await disputeService.submitNegotiationDecision(id, decision);
            alert(t('Decision submitted successfully'));
            loadDisputeDetails();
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
            await disputeService.submitDisputeNegotiationSuggestion(id, suggestionText.trim());
            setSuggestionText('');
            loadDisputeDetails();
        } catch (error) {
            alert(t('Failed to send suggestion'));
        } finally {
            setActionLoading(false);
        }
    };

    const handleEscalateToClaim = () => {
        navigate('/settings/resolutions/claims/create', { 
            state: { 
                disputeId: id,
                disputeNumber: dispute?.dispute_number
            } 
        });
    };

    const handleCloseDispute = async () => {
        if (!window.confirm(t('Are you sure you want to close this dispute?'))) return;
        setActionLoading(true);
        try {
            // Assuming there's a closeDispute endpoint or status update
            await disputeService.updateDisputeStatus(id, 'closed');
            alert(t('Dispute closed successfully'));
            navigate('/settings/resolutions');
        } catch (error) {
            alert(t('Failed to close dispute'));
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return <div className="ma-loading-state"><div className="ma-spinner"></div></div>;
    }

    if (!dispute) {
        return (
            <div className="dispute-not-found">
                <AlertTriangle size={48} color="#ef4444" />
                <p>{t('Dispute not found')}</p>
                <button onClick={() => navigate(-1)} className="back-btn-simple">
                    {t('Go Back')}
                </button>
            </div>
        );
    }

    const currentUserId = user?.id;
    const isSeller = currentUserId && dispute.seller_id && Number(currentUserId) === Number(dispute.seller_id);
    const isBuyer = currentUserId && dispute.user_id && Number(currentUserId) === Number(dispute.user_id);
    
    // Dynamic negotiation fields from API
    const negBuyerDec = dispute.negotiation_buyer_decision;
    const negSellerDec = dispute.negotiation_seller_decision;
    const hasSellerResponded = !!dispute.seller_decision;
    const isResolved = dispute.status === 'resolved' || dispute.status === 'settled';
    const isNegotiating = dispute.status === 'negotiating';

    // Check if current user needs to make a decision
    const showDecisionActions = isNegotiating && (
        (isSeller && !negSellerDec) || 
        (isBuyer && !negBuyerDec)
    );

    const getStatusConfig = (status) => {
        switch (status) {
            case 'resolved':
            case 'settled': return { color: '#00C853', label: t('Resolved'), icon: <CheckCircle size={32} /> };
            case 'pending': return { color: '#FFA500', label: t('Pending'), icon: <Clock size={32} /> };
            case 'under_review': return { color: '#4169E1', label: t('Under Review'), icon: <Clipboard size={32} /> };
            case 'negotiating': return { color: '#9370DB', label: t('Negotiating'), icon: <Handshake size={32} /> };
            default: return { color: '#6b7280', label: status, icon: <Info size={32} /> };
        }
    };

    const statusConfig = getStatusConfig(dispute.status);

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
            { id: 'created', type: 'info', title: t('Dispute Created'), time: formatDate(dispute.created_at), icon: <Clock size={16} /> }
        ];

        if (dispute.seller_decision) {
            activities.push({ 
                id: 'responded', 
                type: 'success', 
                title: t('Seller Responded'), 
                time: formatDate(dispute.updated_at), 
                icon: <MessageSquare size={16} /> 
            });
        }

        if (dispute.status === 'negotiating') {
            activities.push({ 
                id: 'negotiating', 
                type: 'warning', 
                title: t('Negotiation Started'), 
                time: t('Ongoing'), 
                icon: <Handshake size={16} /> 
            });
        }

        if (isResolved) {
            activities.push({ 
                id: 'resolved', 
                type: 'success', 
                title: t('Agreement Reached'), 
                time: formatDate(dispute.updated_at), 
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
        <div className="dispute-detail-page">
            <div className="dispute-header">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                </button>
                <h3>{isResolved ? t('Resolved Dispute') : t('Dispute')} #{dispute.dispute_number}</h3>
                <div className="header-spacer"></div>
            </div>

            {/* Guideline Banner (Parity with Mobile) */}
            <div className="guideline-banner-premium" onClick={() => navigate('/settings/resolutions/guidelines/dispute')}>
                <div className="guideline-content">
                    <span className="guideline-text-caps">{t('ROUNDBUY DISPUTE GUIDELINES & RES. RECOMMENDATION')}</span>
                    <Info size={18} />
                </div>
            </div>

            <div className="dispute-content">
                {/* Visual Progress Stepper */}
                <ResolutionStepper currentStage="dispute" />

                {/* Status Banner */}
                <div className="status-banner-premium" style={{ borderLeft: `4px solid ${statusConfig.color}` }}>
                    <div className="banner-icon-bg">
                        {statusConfig.icon}
                    </div>
                    <div className="banner-text-premium">
                        <h4>{statusConfig.label}</h4>
                        <p>{t('Case #')}{dispute.dispute_number}</p>
                    </div>
                </div>

                {/* Party Profiles (Social Dynamism) */}
                <div className="parties-container">
                    <PartyProfile 
                        role="ISSUER" 
                        name={dispute.user_name || 'Buyer'} 
                        avatar={dispute.user_avatar}
                        isMe={isBuyer}
                    />
                    <div className="parties-vs">
                        <div className="vs-line"></div>
                        <span className="vs-text">VS</span>
                        <div className="vs-line"></div>
                    </div>
                    <PartyProfile 
                        role="RESPONDENT" 
                        name={dispute.respondent_name || 'Seller'} 
                        avatar={dispute.respondent_avatar}
                        isMe={isSeller}
                    />
                </div>

                {/* Dynamic Activity Timeline */}
                <RecentActivity />

                {/* Info Card Summary */}
                <div className="glass-card mb-20">
                    <div className="info-row">
                        <span className="info-label">{t('Product:')}</span>
                        <span className="info-value-bold">{dispute.ad_title || dispute.product_name || 'N/A'}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">{t('Created on:')}</span>
                        <span className="info-value">{formatDate(dispute.created_at)}</span>
                    </div>
                </div>

                {/* Decision Display (Two-row layout) */}
                {(hasSellerResponded || isResolved || isNegotiating) && (
                    <div className="decision-group">
                        <h4 className="section-title-caps">{t("DECISIONS BY SELLER AND BUYER")}</h4>
                        
                        {/* Seller Row */}
                        <div className="decision-row">
                            <span className="decision-label">{t('SELLER')}:</span>
                            <span className={`decision-value ${negSellerDec === 'accept' || isResolved ? 'accepted' : ''}`}>
                                {negSellerDec === 'accept' || isResolved ? t('I Accept the negotiated resolution!') : 
                                 negSellerDec === 'decline' ? t('I decline the negotiated resolution!') : 
                                 t('Awaiting seller decision...')}
                            </span>
                            <div className={`checkbox-ui sm ${negSellerDec === 'accept' || isResolved ? 'checked' : ''}`}>
                                {(negSellerDec === 'accept' || isResolved) && <CheckCircle size={14} />}
                            </div>
                        </div>

                        {/* Buyer Row */}
                        <div className="decision-row">
                            <span className="decision-label">{t('BUYER')}:</span>
                            <span className={`decision-value ${negBuyerDec === 'accept' || isResolved ? 'accepted' : ''}`}>
                                {negBuyerDec === 'accept' || isResolved ? t('I Accept the negotiated resolution!') : 
                                 negBuyerDec === 'decline' ? t('I decline the negotiated resolution!') : 
                                 t('Awaiting buyer decision...')}
                            </span>
                            <div className={`checkbox-ui sm ${negBuyerDec === 'accept' || isResolved ? 'checked' : ''}`}>
                                {(negBuyerDec === 'accept' || isResolved) && <CheckCircle size={14} />}
                            </div>
                        </div>

                        {/* Suggestions Display */}
                        {(dispute.buyer_suggestion || dispute.seller_suggestion) && (
                            <div className="suggestions-display-box">
                                {dispute.buyer_suggestion && (
                                    <div className="suggestion-item">
                                        <span className="suggestion-author">{t("Buyer's Suggestion:")}</span>
                                        <p className="suggestion-text">{dispute.buyer_suggestion}</p>
                                    </div>
                                )}
                                {dispute.seller_suggestion && (
                                    <div className="suggestion-item">
                                        <span className="suggestion-author">{t("Seller's Suggestion:")}</span>
                                        <p className="suggestion-text">{dispute.seller_suggestion}</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Resolution Recommendation Acknowledgment */}
                        {isNegotiating && dispute.buyer_suggestion && dispute.seller_suggestion && (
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

                {/* Buyer's Issue Section */}
                <section className="dispute-section">
                    <div className="section-header">
                        <h4>{t("BUYER'S ISSUE")}</h4>
                        <span className="section-time">{formatDate(dispute.created_at)}</span>
                    </div>

                    <div className="field-group">
                        <label className="field-label-small">{t('The Disputed Issue with the product:')}</label>
                        <div className="text-display-box">
                            {dispute.problem_description || dispute.description}
                        </div>
                    </div>

                    <div className="field-group">
                        <label className="field-label-small">{t('Issuers Demand:')}</label>
                        <div className="text-display-box">
                            {dispute.dispute_category || dispute.buyer_demand || t('Full refund requested')}
                        </div>
                    </div>

                    <div className="evidence-actions-premium">
                        <button className="view-evidence-link" onClick={() => {}}>
                            <FileText size={18} />
                            <span>{t('View Issue Details')}</span>
                            <ChevronRight size={16} className="ml-auto" />
                        </button>
                        <button className="view-evidence-link" onClick={() => {}}>
                            <Shield size={18} />
                            <span>{t("View Buyer's Evidence")}</span>
                            <ChevronRight size={16} className="ml-auto" />
                        </button>
                    </div>
                </section>

                {/* Negotiation Suggestion Form */}
                {isNegotiating && !((isBuyer && dispute.buyer_suggestion) || (isSeller && dispute.seller_suggestion)) && (
                    <section className="dispute-section suggestion-input-section">
                        <div className="section-header">
                            <h4>{isBuyer ? t("BUYER'S SUGGESTION") : t("SELLER'S SUGGESTION")}</h4>
                            <span className="section-time">{t('Now')}</span>
                        </div>
                        <div className="field-group">
                            <label className="field-label-small">{t('Describe your proposed settlement:')}</label>
                            <textarea 
                                className="response-textarea"
                                placeholder={t('Enter your suggestion...')}
                                value={suggestionText}
                                onChange={(e) => setSuggestionText(e.target.value)}
                            />
                        </div>
                        <button 
                            className="btn-primary btn-full mt-10" 
                            onClick={handleSendSuggestion}
                            disabled={actionLoading || !suggestionText.trim()}
                        >
                            {actionLoading ? t('Sending...') : t('Give Suggestion')}
                        </button>
                    </section>
                )}

                {/* Seller's Response Form */}
                {isSeller && !hasSellerResponded && !isResolved && (
                    <section className="dispute-section seller-input-section">
                        <div className="section-header">
                            <h4>{t("SELLER'S RESPONSE")}</h4>
                            <span className="section-time">{t('Now')}</span>
                        </div>

                        <div className="field-group">
                            <label className="field-label-small">{t('Response to the Disputed Issue:')}</label>
                            <textarea 
                                className="response-textarea"
                                placeholder={t("Enter your response...")}
                                value={sellerResponse}
                                onChange={(e) => setSellerResponse(e.target.value)}
                            />
                        </div>

                        <h4 className="section-title-caps">{t("SELLER'S DECISION")}</h4>
                        <div className="decision-selection">
                            <label className={`decision-option ${sellerDecision === 'accept' ? 'selected' : ''}`}>
                                <span>{t('I accept the Demand and Cancel the deal!')}</span>
                                <div className="checkbox-ui">
                                    {sellerDecision === 'accept' && <CheckCircle size={16} />}
                                </div>
                                <input type="radio" name="decision" value="accept" onChange={() => setSellerDecision('accept')} />
                            </label>
                            <label className={`decision-option ${sellerDecision === 'decline' ? 'selected' : ''}`}>
                                <span>{t('I decline the Demand and keep to the Agreement!')}</span>
                                <div className="checkbox-ui gray">
                                    {sellerDecision === 'decline' && <XCircle size={16} />}
                                </div>
                                <input type="radio" name="decision" value="decline" onChange={() => setSellerDecision('decline')} />
                            </label>
                        </div>

                        <div className="evidence-upload-links-row">
                            <button className="upload-btn-simple" onClick={() => { }}>
                                {t('Upload Evidence')}
                            </button>
                            <button className="upload-btn-simple" onClick={() => { }}>
                                {t('View Chat History')}
                            </button>
                        </div>

                        <button 
                            className="btn-primary btn-full mt-20" 
                            onClick={handleSendResponse}
                            disabled={actionLoading || !sellerDecision || !sellerResponse.trim()}
                        >
                            {actionLoading ? t('Sending...') : t('Send Response to Buyer')}
                        </button>
                    </section>
                )}

                {/* Status-specific action blocks */}
                {isBuyer && !isResolved && dispute.status === 'under_review' && (
                    <div className="status-block failed mt-20">
                        <h4 className="status-red-bold">{t('The Issue has not been settled!')}</h4>
                        <p className="status-black-bold">{t('Consider negotiating or escalating')}</p>
                        
                        <div className="display-flex flex-column gap-10 mt-15">
                            <button className="btn-primary btn-full" onClick={handleEscalateToClaim}>
                                {t('Escalate to Claim')}
                            </button>
                            <button className="btn-outline btn-full" onClick={handleCloseDispute}>
                                {t('Close the Dispute')}
                            </button>
                        </div>
                    </div>
                )}

                {/* More Info Footer */}
                <div className="dispute-more-info">
                    <p>{t('More information on Issues & Disputes,')} <a href="#">{t('click here')}</a></p>
                    <Info size={18} color="#6b7280" />
                </div>

                {/* Resolution Status Block */}
                {isResolved && (
                    <div className="status-block settled">
                        <CheckCircle size={24} color="#00C853" />
                        <h4 className="status-green-bold">{t('This dispute has been resolved successfully!')}</h4>
                        <button className="btn-outline btn-full mt-10" onClick={handleCloseDispute}>
                            {t('Close Case')}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DisputeDetail;

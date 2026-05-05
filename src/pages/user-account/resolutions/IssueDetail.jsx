import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { 
    ChevronLeft, Clock, AlertCircle, MessageSquare, Send, 
    Handshake, CheckCircle, XCircle, Info, Shield, User,
    FileText, ChevronRight
} from 'lucide-react';
import disputeService from '../../../services/disputeService';
import './IssueDetail.css';

const IssueDetail = () => {
    const { t } = useTranslation();
    const { id: issueId } = useParams();
    const navigate = useNavigate();

    const [issue, setIssue] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newMessage, setNewMessage] = useState('');
    const [sendingMessage, setSendingMessage] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [currentUserId, setCurrentUserId] = useState(null);

    // Seller response state
    const [sellerDecision, setSellerDecision] = useState(null); // 'accept' or 'decline'
    const [sellerResponseText, setSellerResponseText] = useState('');

    // Negotiation state
    const [suggestionText, setSuggestionText] = useState('');

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            const user = JSON.parse(userData);
            setCurrentUserId(user.id);
        }
        loadIssueDetails();
    }, [issueId]);

    const loadIssueDetails = async () => {
        try {
            setLoading(true);
            const [issueResponse, messagesResponse] = await Promise.all([
                disputeService.getIssueById(issueId),
                disputeService.getIssueMessages(issueId),
            ]);

            if (issueResponse.success || issueResponse.data) {
                setIssue(issueResponse.data || issueResponse);
            }

            if (messagesResponse.success || Array.isArray(messagesResponse)) {
                setMessages(messagesResponse.data || messagesResponse || []);
            }
        } catch (error) {
            console.error('Load issue details error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSendResponse = async () => {
        if (!sellerDecision || !sellerResponseText.trim()) return;

        setActionLoading(true);
        try {
            const response = await disputeService.respondToIssue(issueId, {
                decision: sellerDecision,
                response_text: sellerResponseText.trim()
            });

            if (response.success || response) {
                alert(t('Response Sent Successfully'));
                setSellerDecision(null);
                setSellerResponseText('');
                loadIssueDetails();
            }
        } catch (error) {
            alert(t('Failed to send response'));
        } finally {
            setActionLoading(false);
        }
    };

    const handleCloseIssue = async () => {
        if (!window.confirm(t('Are you sure you want to close this issue?'))) return;

        setActionLoading(true);
        try {
            const response = await disputeService.closeIssue(issueId);
            if (response.success || response) {
                alert(t('Issue Closed Successfully'));
                navigate('/settings/resolutions');
            }
        } catch (error) {
            alert(t('Failed to close issue'));
        } finally {
            setActionLoading(false);
        }
    };

    const handleEscalateToDispute = () => {
        navigate('/settings/resolutions/create', { 
            state: { 
                issueId: issueId,
                issueNumber: issue?.issue_number,
                preSelectedType: 'buyer_initiated'
            } 
        });
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim()) return;

        setSendingMessage(true);
        try {
            const response = await disputeService.addIssueMessage(issueId, newMessage.trim());
            if (response.success || response) {
                setNewMessage('');
                loadIssueDetails();
            }
        } catch (error) {
            console.error('Send message error:', error);
        } finally {
            setSendingMessage(false);
        }
    };

    const handleNegotiationDecision = async (decision) => {
        setActionLoading(true);
        try {
            const response = await disputeService.submitIssueNegotiationDecision(issueId, decision);
            if (response.success || response) {
                alert(t('Decision Submitted Successfully'));
                loadIssueDetails();
            }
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
            const response = await disputeService.submitIssueNegotiationSuggestion(issueId, suggestionText.trim());
            if (response.success || response) {
                setSuggestionText('');
                loadIssueDetails();
            }
        } catch (error) {
            alert(t('Failed to submit suggestion'));
        } finally {
            setActionLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (loading) {
        return <div className="ma-loading-state"><div className="ma-spinner"></div></div>;
    }

    if (!issue) {
        return (
            <div className="issue-error">
                <AlertCircle size={48} color="#ef4444" />
                <h3>{t('Issue not found')}</h3>
                <button onClick={() => navigate(-1)}>{t('Go Back')}</button>
            </div>
        );
    }

    const isSeller = issue.other_party_id === currentUserId || issue.seller_id === currentUserId;
    const isBuyer = issue.created_by === currentUserId || issue.buyer_id === currentUserId;
    
    // Negotiation states for Issue (Stage 1)
    const negSellerDec = issue.seller_confirmed ? 'accept' : (issue.seller_decision === 'decline' ? 'decline' : null);
    const negBuyerDec = issue.buyer_confirmed ? 'accept' : null;
    const isSettled = issue.status === 'settled' || (issue.seller_confirmed && issue.buyer_confirmed);
    const isNegotiating = issue.status === 'negotiating';
    const sellerHasResponded = !!negSellerDec;
    const canRespond = isSeller && issue.status === 'open';
    
    // Check if current user needs to make a decision
    const showDecisionActions = issue.status === 'negotiating' && (
        (isSeller && !issue.seller_confirmed) || 
        (isBuyer && !issue.buyer_confirmed)
    );

    const getStatusLabelColor = (status) => {
        switch (status) {
            case 'settled': return '#00C853';
            case 'open': return '#f59e0b';
            case 'seller_responded': return '#3b82f6';
            case 'negotiating': return '#8b5cf6';
            default: return '#6b7280';
        }
    };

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
            { id: 'created', type: 'info', title: t('Issue Created'), time: formatDate(issue.created_at), icon: <Clock size={16} /> }
        ];

        if (issue.seller_decision) {
            activities.push({ 
                id: 'responded', 
                type: 'success', 
                title: t('Seller Responded'), 
                time: formatDate(issue.updated_at), 
                icon: <MessageSquare size={16} /> 
            });
        }

        if (issue.status === 'negotiating') {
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
                time: formatDate(issue.updated_at), 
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

    return (
        <div className="issue-detail-page">
            {/* Header */}
            <div className="issue-header">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                </button>
                <div className="header-text">
                    <h3>{isSettled ? t('Settled Issue #') : t('An Issue #')}{issue.issue_number}</h3>
                    <span className="issue-id">ID: {issue.issue_number}</span>
                </div>
            </div>

            <div className="issue-content">
                {/* Visual Progress Stepper */}
                <ResolutionStepper currentStage="issue" />

                {/* Handshake/Status Banner */}
                <div className={`status-banner-premium ${isSettled ? 'settled' : ''}`}>
                    <div className="banner-icon-bg">
                        {isSettled ? <CheckCircle size={40} color="#00C853" /> : <Handshake size={40} color="#505050" />}
                    </div>
                    <div className="banner-text-premium">
                        <h4>{isSettled ? t('Issue Settled Successfully') : t('Resolution in Progress')}</h4>
                        <p>{isSettled ? t('The agreement has been reached.') : t('Waiting for party decisions.')}</p>
                    </div>
                </div>

                {/* Party Profiles (Social Dynamism) */}
                <div className="parties-container">
                    <PartyProfile 
                        role="ISSUER" 
                        name={issue.creator_name || issue.buyer_name || 'Buyer'} 
                        avatar={issue.creator_avatar || issue.buyer_avatar}
                        isMe={isBuyer}
                    />
                    <div className="parties-vs">
                        <div className="vs-line"></div>
                        <span className="vs-text">VS</span>
                        <div className="vs-line"></div>
                    </div>
                    <PartyProfile 
                        role="RESPONDENT" 
                        name={issue.other_party_name || issue.seller_name || 'Seller'} 
                        avatar={issue.other_party_avatar || issue.seller_avatar}
                        isMe={isSeller}
                    />
                </div>

                {/* Case Info Summary */}
                <div className="glass-card mb-20">
                    <div className="info-row">
                        <span className="info-label">{t('Product:')}</span>
                        <span className="info-value-bold">{issue.product_name || issue.ad_title}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">{t('Created on:')}</span>
                        <span className="info-value">{formatDate(issue.created_at)}</span>
                    </div>
                </div>

                {/* Dynamic Activity Timeline */}
                <RecentActivity />

                {/* Decision Display (Two-row layout) */}
                {(sellerHasResponded || isSettled || isNegotiating) && (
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
                        {(issue.buyer_suggestion || issue.seller_suggestion) && (
                            <div className="suggestions-display-box">
                                {issue.buyer_suggestion && (
                                    <div className="suggestion-item">
                                        <span className="suggestion-author">{t("Buyer's Suggestion:")}</span>
                                        <p className="suggestion-text">{issue.buyer_suggestion}</p>
                                    </div>
                                )}
                                {issue.seller_suggestion && (
                                    <div className="suggestion-item">
                                        <span className="suggestion-author">{t("Seller's Suggestion:")}</span>
                                        <p className="suggestion-text">{issue.seller_suggestion}</p>
                                    </div>
                                )}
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
                <div className="issue-info-card">
                    <div className="issue-details-section">
                        <h4 className="section-title-caps">{t("BUYER'S ISSUE")}</h4>
                        <div className="issue-text-block">
                            <span className="field-label-small">{t('The issue with the item:')}</span>
                            <p>{issue.issue_description}</p>
                        </div>
                        {issue.buyer_request && (
                            <div className="issue-text-block">
                                <span className="field-label-small">{t('Issuers Requests:')}</span>
                                <p>{issue.buyer_request}</p>
                            </div>
                        )}
                        
                        <div className="evidence-actions-premium">
                            <button className="view-evidence-link" onClick={() => navigate(`/settings/resolutions/evidence/${issueId}?role=buyer`)}>
                                <Shield size={18} />
                                <span>{t('View Issue & Request')}</span>
                                <ChevronRight size={16} className="ml-auto" />
                            </button>
                            <button className="view-evidence-link" onClick={() => navigate(`/settings/resolutions/evidence/${issueId}?role=buyer`)}>
                                <FileText size={18} />
                                <span>{t('View Uploaded evidence')}</span>
                                <ChevronRight size={16} className="ml-auto" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Negotiation Suggestion Form */}
                {isNegotiating && !((isBuyer && issue.buyer_suggestion) || (isSeller && issue.seller_suggestion)) && (
                    <div className="negotiation-suggestion-form glass-card">
                        <h4 className="section-title-caps">{isBuyer ? t("BUYER'S SUGGESTION") : t("SELLER'S SUGGESTION")}</h4>
                        <p className="section-hint">{t('Propose a settlement to the other party:')}</p>
                        
                        <textarea 
                            className="response-textarea"
                            placeholder={t('Describe your proposed solution...')}
                            value={suggestionText}
                            onChange={(e) => setSuggestionText(e.target.value)}
                        />

                        <button 
                            className="send-response-btn"
                            disabled={!suggestionText.trim() || actionLoading}
                            onClick={handleSendSuggestion}
                        >
                            {actionLoading ? t('Submitting...') : t('Give Suggestion')}
                        </button>
                    </div>
                )}

                {/* Seller Response Form */}
                {canRespond && (
                    <div className="seller-response-form">
                        <h4 className="section-title-caps">{t("SELLER'S RESPONSE")}</h4>
                        <p className="section-hint">{t('Response to the issue:')}</p>
                        
                        <textarea 
                            className="response-textarea"
                            placeholder={t('Explain your decision...')}
                            value={sellerResponseText}
                            onChange={(e) => setSellerResponseText(e.target.value)}
                        />

                        <h4 className="section-title-caps">{t("SELLER'S DECISION")}</h4>
                        
                        <div className="decision-selection">
                            <label className={`decision-option ${sellerDecision === 'accept' ? 'selected' : ''}`}>
                                <span>{t('I Accept the Request and Cancel the deal!')}</span>
                                <div className="checkbox-ui">
                                    {sellerDecision === 'accept' && <CheckCircle size={16} />}
                                </div>
                                <input type="radio" name="decision" value="accept" onChange={() => setSellerDecision('accept')} />
                            </label>

                            <label className={`decision-option ${sellerDecision === 'decline' ? 'selected' : ''}`}>
                                <span>{t('I decline the Request and keep to the Agreement!')}</span>
                                <div className="checkbox-ui gray">
                                    {sellerDecision === 'decline' && <XCircle size={16} />}
                                </div>
                                <input type="radio" name="decision" value="decline" onChange={() => setSellerDecision('decline')} />
                            </label>

                            <label className={`decision-option ${sellerDecision === 'negotiate' ? 'selected' : ''}`}>
                                <span>{t('Continue and Negotiate to find a solution.')}</span>
                                <div className="checkbox-ui gray">
                                    {sellerDecision === 'negotiate' && <Handshake size={16} />}
                                </div>
                                <input type="radio" name="decision" value="negotiate" onChange={() => setSellerDecision('negotiate')} />
                            </label>
                        </div>

                        <p className="subtext-small">
                            {t("Please note! Cancellation returns Buyer's Fee to Buyer!")}
                        </p>

                        <button 
                            className="send-response-btn"
                            disabled={!sellerDecision || !sellerResponseText.trim() || actionLoading}
                            onClick={handleSendResponse}
                        >
                            {actionLoading ? t('Sending...') : t('Send Response to')}
                        </button>
                    </div>
                )}

                {/* Status Messages & Actions */}
                {isSettled && (
                    <div className="status-block settled">
                        <h4 className="status-green-bold">{t('The Issue has been settled successfully!')}</h4>
                        <p className="status-green-small">{t("Buyer's Fee will be returned in 2-4 days to Buyer.")}</p>
                        
                        <button className="action-btn close-btn" onClick={handleCloseIssue} disabled={actionLoading}>
                            {t('Close the Issue')}
                        </button>
                    </div>
                )}

                {issue.status === 'seller_responded' && issue.seller_decision === 'decline' && isBuyer && (
                    <div className="status-block failed">
                        <h4 className="status-red-bold">{t('The Issue has not been settled!')}</h4>
                        <p className="status-black-bold">{t('Consider negotiating')}</p>
                        
                        <div className="buyer-actions">
                            <button className="action-btn dispute-btn" onClick={handleEscalateToDispute}>
                                {t('Dispute the Issue')}
                            </button>
                            <button className="action-btn close-btn" onClick={handleCloseIssue}>
                                {t('Close the Issue')}
                            </button>
                            <button className="action-btn negotiate-btn" onClick={() => {
                                // Set seller decision to negotiate to trigger negotiation flow
                                setSellerDecision('negotiate');
                                // In a real scenario, this would likely be an API call to change status
                            }}>
                                {t('Continue Negotiating')}
                            </button>
                        </div>
                    </div>
                )}

                {/* Footer Info */}
                <div className="issue-footer-info">
                    <p>{t('More information on Issues,')} <a href="#">{t('click here')}</a></p>
                    <Info size={16} color="#6b7280" />
                </div>
            </div>
        </div>
    );
};

export default IssueDetail;

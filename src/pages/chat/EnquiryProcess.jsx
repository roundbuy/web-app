import React, { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, Camera, Send, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import messagingService from '../../services/messagingService';
import advertisementService from '../../services/advertisementService';
import settingsService from '../../services/settingsService';
import QuickBuyButton from '../../components/payment/QuickBuyButton';
import ChatRestrictionsModal from '../../components/chat/ChatRestrictionsModal';
import ChatUploadImagesModal from '../../components/chat/ChatUploadImagesModal';
import './EnquiryProcess.css';

const EnquiryProcess = () => {
    const { id: advertisementId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();

    // Initial state from navigation if coming from ProductDetails
    const initialConvId = new URLSearchParams(location.search).get('convId');
    const initialOfferAmt = location.state?.offerAmount || '';
    const productTitle = location.state?.title || '';

    const [conversationId, setConversationId] = useState(initialConvId);
    const [conversation, setConversation] = useState(null);
    const [product, setProduct] = useState(null);
    const [messages, setMessages] = useState([]);
    const [offers, setOffers] = useState([]);

    const [messageInput, setMessageInput] = useState('');
    const [offerAmount, setOfferAmount] = useState(initialOfferAmt);
    const [offerError, setOfferError] = useState('');
    const [offerSuccess, setOfferSuccess] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [isSafetyModalOpen, setIsSafetyModalOpen] = useState(false);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    // Offer rules fetched from server (DB-driven)
    const [offerRules, setOfferRules] = useState({
        min_offer_percentage: 60,
        min_offer_tooltip_text:
            'Offers lower than 60% of the asking price are not possible, to reflect items true value.'
    });

    const messagesEndRef = useRef(null);

    const currentUserId = user?.id;
    const isCurrentUserSeller = conversation?.seller_id === currentUserId;

    useEffect(() => {
        // Fetch offer rules once on mount
        settingsService.getOfferRules().then((rules) => setOfferRules(rules));
    }, []);

    useEffect(() => {
        loadData();
    }, [advertisementId, conversationId]);

    const loadData = async () => {
        setLoading(true);
        try {
            // 1. Fetch Product details
            const adRes = await advertisementService.getAdvertisementDetails(advertisementId);
            if (adRes.data?.success) {
                setProduct(adRes.data.advertisement);
            }

            // 2. Resolve Conversation
            let activeConvId = conversationId;
            if (!activeConvId) {
                const convRes = await messagingService.getConversations();
                if (convRes.data?.success && convRes.data.conversations) {
                    const existing = convRes.data.conversations.find(
                        c => c.advertisement_id === parseInt(advertisementId)
                    );
                    if (existing) {
                        activeConvId = existing.id;
                        setConversationId(existing.id);
                        setConversation(existing);
                    }
                }
            } else if (!conversation) {
                // If we have an ID but no object, re-fetch messages sets conversation object
            }

            // 3. Fetch Messages & Offers if conversation exists
            if (activeConvId) {
                await Promise.all([
                    loadMessages(activeConvId),
                    loadOffers(activeConvId)
                ]);
            }
        } catch (error) {
            console.error("Error loading chat data:", error);
        } finally {
            setLoading(false);
        }
    };

    const loadMessages = async (id) => {
        try {
            const res = await messagingService.getConversationMessages(id);
            if (res.data?.success) {
                setConversation(res.data.conversation);
                setMessages(res.data.messages || []);
                scrollToBottom();
            }
        } catch (error) {
            console.error("Failed to load messages", error);
        }
    };

    const loadOffers = async (id) => {
        try {
            const res = await messagingService.getConversationOffers(id);
            if (res.data?.success) {
                setOffers(res.data.offers || []);
            }
        } catch (error) {
            console.error("Failed to load offers", error);
        }
    };

    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    const handleSendMessage = async (e) => {
        e?.preventDefault();
        if (!messageInput.trim() || sending) return;

        setSending(true);
        try {
            const res = await messagingService.sendMessage({
                advertisement_id: advertisementId,
                message: messageInput.trim()
            });

            if (res.data?.success) {
                setMessageInput('');
                const newMessage = res.data.message;

                // Optimistically append
                setMessages(prev => [...prev, {
                    ...newMessage,
                    isCurrentUser: true,
                    sender_name: user?.username || 'You',
                    sender_avatar: user?.profile_image
                }]);

                if (res.data.conversation_id && !conversationId) {
                    setConversationId(res.data.conversation_id);
                    setConversation({ id: res.data.conversation_id });
                }
                scrollToBottom();
            }
        } catch (error) {
            alert('Failed to send message');
        } finally {
            setSending(false);
        }
    };

    const handleMakeOffer = async () => {
        if (!offerAmount || isNaN(offerAmount) || sending) return;

        const minPct = offerRules.min_offer_percentage / 100;
        const minOffer = (product?.price || 0) * minPct;

        if (parseFloat(offerAmount) < minOffer) {
            setOfferError(offerRules.min_offer_tooltip_text);
            return;
        }
        setOfferError('');
        setOfferSuccess('');

        setSending(true);
        try {
            let activeConvId = conversationId;

            // Auto start conv if missing
            if (!activeConvId) {
                const initMsg = await messagingService.sendMessage({
                    advertisement_id: advertisementId,
                    message: `I'm interested in this item and would like to make an offer of £${offerAmount}`
                });
                if (initMsg.data?.success) {
                    activeConvId = initMsg.data.conversation_id;
                    setConversationId(activeConvId);
                    setConversation({ id: activeConvId });
                }
            }

            if (activeConvId) {
                const res = await messagingService.makeOffer({
                    conversation_id: activeConvId,
                    offered_price: parseFloat(offerAmount),
                    message: `Offer: £${offerAmount}`
                });

                if (res.data?.success) {
                        setOfferAmount('');
                        setOfferSuccess('Offer sent successfully! The seller will be notified.');
                        setTimeout(() => setOfferSuccess(''), 5000);
                        await loadOffers(activeConvId);
                        await loadMessages(activeConvId);
                    } else {
                        setOfferError(res.data?.message || 'Failed to make offer');
                    }
            }
        } catch (error) {
            console.error('Offer error:', error);
            const serverMsg = error?.response?.data?.message;
            setOfferError(serverMsg || 'Failed to send offer. Please try again.');
        } finally {
            setSending(false);
        }
    };

    const handleRespondOffer = async (offerId, action) => {
        setSending(true);
        try {
            const res = await messagingService.respondToOffer(offerId, { action });
            if (res.data?.success) {
                await loadOffers(conversationId);
                await loadMessages(conversationId);
            }
        } catch (err) {
            console.error('Respond to offer error:', err);
        } finally {
            setSending(false);
        }
    };

    // Combine and sort messages+offers
    const combinedTimeline = React.useMemo(() => {
        const offerMessages = offers.map(o => ({
            ...o,
            type: 'offer',
            offer_id: o.id,
            amount: o.offered_price
        }));
        const all = [...messages, ...offerMessages];
        return all.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    }, [messages, offers]);

    const displayTitle = product?.title || productTitle || conversation?.advertisement_title || "Loading...";
    const getImageUrl = (urlOrArray) => {
        if (!urlOrArray) return 'https://placehold.co/150x150';
        let url = urlOrArray;
        if (Array.isArray(urlOrArray)) url = urlOrArray[0];
        else if (typeof urlOrArray === 'string' && urlOrArray.startsWith('[')) {
            try { url = JSON.parse(urlOrArray)[0]; } catch (e) { }
        }
        if (!url) return 'https://placehold.co/150x150';
        if (url.startsWith('http')) return url;
        return `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}${url.startsWith('/') ? url : '/' + url}`;
    };

    const formatTimestamp = (dateString) => {
        if (!dateString) return '';
        const d = new Date(dateString);
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    };

    return (
        <div className="enquiry-process-wrapper">
            <div className="enquiry-header">
                <button onClick={() => navigate(-1)} className="enquiry-back">
                    <ChevronLeft size={24} color="#000" />
                </button>
                <h2>Listing chat: {displayTitle}</h2>
            </div>

            {loading ? (
                <div className="enquiry-loading">Loading chat...</div>
            ) : (
                <div className="enquiry-main-content">
                    {/* Top Ad Info Box */}
                    <div className="enquiry-ad-card">
                        <img
                            src={getImageUrl(product?.images || conversation?.advertisement_images)}
                            alt="product"
                            className="ad-card-image"
                        />
                        <div className="ad-card-details">
                            <div className="ad-card-title">{displayTitle}</div>
                            <div className="ad-card-distance">Distance: 1000 m / 25 min walk</div>

                            {/* Offer controls for buyer */}
                            {(currentUserId == conversation?.buyer_id || !conversation) && (
                                <div className="ad-offer-controls">
                                    {/* Live min-price hint bar */}
                                    {product?.price && (
                                        <div className="offer-price-range-bar">
                                            <div className="offer-range-labels">
                                                <span className="offer-range-min">
                                                    Min: £{((product.price * offerRules.min_offer_percentage) / 100).toFixed(2)}
                                                </span>
                                                <span className="offer-range-asking">
                                                    Asking: £{parseFloat(product.price).toFixed(2)}
                                                </span>
                                            </div>
                                            <div className="offer-range-track">
                                                <div
                                                    className="offer-range-fill"
                                                    style={{
                                                        width: offerAmount && !isNaN(offerAmount)
                                                            ? `${Math.min(100, Math.max(0, (parseFloat(offerAmount) / product.price) * 100))}%`
                                                            : '0%',
                                                        backgroundColor: offerAmount && parseFloat(offerAmount) < (product.price * offerRules.min_offer_percentage / 100)
                                                            ? 'hsl(0 75% 55%)'
                                                            : 'hsl(142 70% 45%)'
                                                    }}
                                                />
                                                <div
                                                    className="offer-range-min-marker"
                                                    style={{ left: `${offerRules.min_offer_percentage}%` }}
                                                    title={`${offerRules.min_offer_percentage}% minimum`}
                                                />
                                            </div>
                                        </div>
                                    )}
                                    <div className="ad-offer-input-group">
                                        <div className={`ad-offer-input-wrapper ${offerError ? 'input-error' : offerAmount && product?.price && parseFloat(offerAmount) >= (product.price * offerRules.min_offer_percentage / 100) ? 'input-valid' : ''}`}>
                                            <span className="currency-symbol">£</span>
                                            <input
                                                id="offer-amount-input"
                                                type="number"
                                                placeholder={product?.price
                                                    ? `Min £${((product.price * offerRules.min_offer_percentage) / 100).toFixed(2)}`
                                                    : '250.00'
                                                }
                                                value={offerAmount}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setOfferAmount(val);
                                                    setOfferSuccess('');
                                                    // Real-time validation: show error while typing if below minimum
                                                    if (val && !isNaN(val) && product?.price) {
                                                        const minOffer = product.price * (offerRules.min_offer_percentage / 100);
                                                        if (parseFloat(val) < minOffer) {
                                                            setOfferError(offerRules.min_offer_tooltip_text);
                                                        } else {
                                                            setOfferError('');
                                                        }
                                                    } else {
                                                        setOfferError('');
                                                    }
                                                }}
                                                className="offer-input"
                                            />
                                        </div>

                                        {/* Inline amber tooltip when below minimum */}
                                        {offerError && (
                                            <div className="offer-tooltip-error" role="alert">
                                                <AlertCircle size={14} />
                                                <span>{offerError}</span>
                                            </div>
                                        )}

                                        {/* Green success confirmation */}
                                        {offerSuccess && (
                                            <div className="offer-tooltip-success" role="status">
                                                <CheckCircle2 size={14} />
                                                <span>{offerSuccess}</span>
                                            </div>
                                        )}
                                    </div>

                                    <button
                                        id="make-offer-btn"
                                        className="ad-make-offer-btn"
                                        onClick={handleMakeOffer}
                                        disabled={
                                            !offerAmount ||
                                            isNaN(offerAmount) ||
                                            sending ||
                                            (product?.price && parseFloat(offerAmount) < (product.price * offerRules.min_offer_percentage / 100))
                                        }
                                    >
                                        {sending ? 'Sending…' : 'Make an Offer'}
                                    </button>
                                    <QuickBuyButton
                                        advertisementId={product?.id}
                                        sellerUserId={conversation?.seller_id}
                                        buttonLabel="Buy"
                                        onSuccess={() => { /* optionally close chat or refetch */ }}
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Chat History Divider */}
                    <div className="chat-date-divider">
                        <span>12 October 2025</span>
                        <a href="#offer-history" className="view-history-link">View Offer History</a>
                    </div>

                    {/* Messages List Area */}
                    <div className="chat-messages-container">
                        {combinedTimeline.map((item, idx) => {
                            const isMe = item.sender_id === currentUserId || item.isCurrentUser;
                            const timeStr = formatTimestamp(item.created_at);
                            const name = isMe ? 'You' : (item.sender_name || 'User');

                            // Handling Offers inside timeline
                            if (item.type === 'offer') {
                                const isOfferFromMe = item.sender_id === currentUserId;
                                if (item.status === 'pending') {
                                    return (
                                        <div key={`offer-${item.offer_id}`} className="chat-offer-card">
                                            <div className="offer-headline">
                                                {isCurrentUserSeller && !isOfferFromMe ? 'New offer' : 'Offer made'}
                                            </div>
                                            <div className="offer-row">
                                                <span><b>{item.sender_name}</b> made an offer to <b>{isOfferFromMe ? 'the seller' : 'you'}</b>:</span>
                                                <span className="offer-amount">£{item.amount}</span>
                                            </div>
                                            {isCurrentUserSeller && !isOfferFromMe && (
                                                <div className="offer-respond-actions">
                                                    <span>Respond</span>
                                                    <button onClick={() => handleRespondOffer(item.offer_id, 'reject')} className="offer-decline">Decline</button>
                                                    <button onClick={() => handleRespondOffer(item.offer_id, 'accept')} className="offer-accept">Accept</button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                }
                                // Accepted/Declined could be rendered here similarly
                                return null;
                            }

                            // Regular Message Component
                            return (
                                <div key={`msg-${item.id || idx}`} className="chat-message-row">
                                    <div className="chat-avatar-wrapper">
                                        {item.sender_avatar ? (
                                            <img src={getImageUrl(item.sender_avatar)} alt="avatar" />
                                        ) : (
                                            <div className="chat-avatar-placeholder">
                                                <div className="online-dot"></div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="chat-message-content">
                                        <div className="chat-message-header">
                                            <span className="chat-username">{name}</span>
                                            <span className="chat-time">{timeStr}</span>
                                        </div>
                                        <div className="chat-message-text">
                                            {item.message}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Bottom Chat Input */}
                    <div className="chat-input-area">
                        <div className="safety-warning">
                            Stay safe in RoundBuy. Don't share personal data, click on external links, or scan codes. Read more on <span className="safety-link" onClick={() => setIsSafetyModalOpen(true)}>Safety Guidelines</span>
                        </div>
                        <form className="chat-input-box" onSubmit={handleSendMessage}>
                            {isCurrentUserSeller && (
                                <button type="button" className="camera-btn" onClick={() => setIsUploadModalOpen(true)} disabled={sending}>
                                    <Camera size={24} color="#666" />
                                </button>
                            )}
                            <input
                                type="text"
                                placeholder="Send a message"
                                value={messageInput}
                                onChange={(e) => setMessageInput(e.target.value)}
                            />
                            <button type="submit" disabled={!messageInput.trim() || sending}>
                                {sending ? '...' : '>'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            <ChatRestrictionsModal
                visible={isSafetyModalOpen}
                onClose={() => setIsSafetyModalOpen(false)}
            />

            <ChatUploadImagesModal
                visible={isUploadModalOpen}
                advertisementId={advertisementId}
                conversationId={conversationId}
                onClose={(shouldRefresh) => {
                    setIsUploadModalOpen(false);
                    if (shouldRefresh && conversationId) {
                        loadMessages(conversationId);
                    }
                }}
            />
        </div>
    );
};

export default EnquiryProcess;

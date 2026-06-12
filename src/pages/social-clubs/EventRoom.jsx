import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Send, Users, ChevronLeft, Heart, Share2,
    MessageSquare, ShoppingBag, Tag, Link2, X,
    ExternalLink, Image as ImageIcon, Plus
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import eventService from '../../services/eventService';
import QuickBuyButton from '../../components/payment/QuickBuyButton';
import './EventRoom.css';

const POLL_INTERVAL = 4000; // 4s polling for chat refresh

const EventRoom = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, token } = useAuth();

    const [roomState, setRoomState]     = useState(null);
    const [messages, setMessages]       = useState([]);
    const [items, setItems]             = useState([]);
    const [participants, setParticipants] = useState([]);
    const [hasJoined, setHasJoined]     = useState(false);
    const [joining, setJoining]         = useState(false);

    const [newMessage, setNewMessage]   = useState('');
    const [sending, setSending]         = useState(false);
    const [bidAmounts, setBidAmounts]   = useState({});

    // Bids & Offers panel
    const [roomBids, setRoomBids]       = useState([]);
    const [activeTab, setActiveTab]     = useState('chat'); // 'chat' | 'bids'
    const [acceptingBid, setAcceptingBid] = useState(null);
    const [decliningBid, setDecliningBid] = useState(null);

    // Link product modal
    const [showLinkModal, setShowLinkModal] = useState(false);
    const [linkInput, setLinkInput]         = useState('');
    const [linking, setLinking]             = useState(false);
    const [linkError, setLinkError]         = useState('');
    const [linkSuccess, setLinkSuccess]     = useState('');

    const chatEndRef   = useRef(null);
    const sseRef       = useRef(null);
    const pollRef      = useRef(null);
    const bidspolRef  = useRef(null);
    const lastMsgIdRef = useRef(0);

    /* ── Scroll to bottom of chat ───────────────────────────── */
    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };
    useEffect(() => { scrollToBottom(); }, [messages]);

    /* ── Initial data fetch ─────────────────────────────────── */
    useEffect(() => {
        const fetchInitialState = async () => {
            try {
                const res = await eventService.getRoomState(id);
                if (res.success) {
                    setRoomState(res.data.event);
                    setParticipants(res.data.participants || []);
                    setItems(res.data.items || []);
                    const isParticipant = (res.data.participants || []).some(p => p.id === user?.id);
                    setHasJoined(isParticipant);
                }
                const chatRes = await eventService.getChat(id);
                if (chatRes.success) {
                    const msgs = chatRes.data.messages || [];
                    setMessages(msgs);
                    if (msgs.length) lastMsgIdRef.current = msgs[msgs.length - 1].id;
                }
            } catch (err) {
                console.error('Failed to load room state:', err);
            }
        };
        fetchInitialState();
    }, [id]);

    /* ── Chat polling (reliable auto-refresh) ───────────────── */
    const pollChat = useCallback(async () => {
        try {
            const chatRes = await eventService.getChat(id);
            if (chatRes.success) {
                const msgs = chatRes.data.messages || [];
                if (msgs.length && msgs[msgs.length - 1].id > lastMsgIdRef.current) {
                    setMessages(msgs);
                    lastMsgIdRef.current = msgs[msgs.length - 1].id;
                }
            }
        } catch {
            // silently fail — polling will retry
        }
    }, [id]);

    /* ── Bids polling ───────────────────────────────────────── */
    const pollBids = useCallback(async () => {
        try {
            const res = await eventService.getRoomBids(id);
            if (res.success) setRoomBids(res.data.bids || []);
        } catch { /* silently fail */ }
    }, [id]);

    useEffect(() => {
        if (!hasJoined) return;
        pollRef.current = setInterval(pollChat, POLL_INTERVAL);
        bidspolRef.current = setInterval(pollBids, 5000);
        // Initial fetch
        pollBids();
        return () => {
            clearInterval(pollRef.current);
            clearInterval(bidspolRef.current);
        };
    }, [hasJoined, pollChat, pollBids]);

    /* ── SSE connection (bonus real-time for items/bids) ────── */
    useEffect(() => {
        if (!token || !hasJoined) return;
        const sseUrl = `${import.meta.env.VITE_API_URL}/mobile-app/events/${id}/room/stream?token=${token}`;
        const source = new EventSource(sseUrl);
        sseRef.current = source;

        source.onmessage = (event) => {
            try {
                const parsed = JSON.parse(event.data);
                handleSSEEvent(parsed.type, parsed.data);
            } catch { /* ignore malformed */ }
        };
        source.onerror = () => source.close();

        return () => { if (sseRef.current) sseRef.current.close(); };
    }, [id, token, hasJoined]);

    const handleSSEEvent = (type, data) => {
        switch (type) {
            case 'new_chat':
                // Chat polling handles messages; SSE is bonus
                setMessages(prev => {
                    if (prev.some(m => m.id === data.id)) return prev;
                    lastMsgIdRef.current = Math.max(lastMsgIdRef.current, data.id);
                    return [...prev, data];
                });
                break;
            case 'new_item':
                setItems(prev => prev.some(i => i.id === data.id) ? prev : [data, ...prev]);
                break;
            case 'new_bid':
                setItems(prev => prev.map(item =>
                    item.id === data.item_id
                        ? { ...item, current_highest_bid: data.bid_amount, current_highest_bidder_id: data.bidder_id }
                        : item
                ));
                break;
            case 'item_updated':
                setItems(prev => prev.map(item =>
                    item.id === data.id ? { ...item, status: data.status, winner_id: data.winner_id } : item
                ));
                break;
            default:
                break;
        }
    };

    /* ── Send message ───────────────────────────────────────── */
    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || sending) return;
        const currentMsg = newMessage;
        setNewMessage('');
        setSending(true);
        try {
            const res = await eventService.sendChat(id, currentMsg);
            // Optimistic: add own message immediately
            if (res.success) {
                const newMsg = res.data?.message || {
                    id: Date.now(),
                    user_id: user?.id,
                    full_name: user?.full_name,
                    message: currentMsg,
                    message_type: 'text',
                    is_system: 0,
                    created_at: new Date().toISOString()
                };
                setMessages(prev => {
                    if (prev.some(m => m.id === newMsg.id)) return prev;
                    lastMsgIdRef.current = Math.max(lastMsgIdRef.current, newMsg.id);
                    return [...prev, newMsg];
                });
            }
        } catch (error) {
            console.error('Failed to send msg:', error);
            setNewMessage(currentMsg);
        } finally {
            setSending(false);
        }
    };

    /* ── Bid ────────────────────────────────────────────────── */
    const handlePlaceBid = async (itemId) => {
        const amount = parseFloat(bidAmounts[itemId]);
        if (!amount || isNaN(amount)) return;
        try {
            await eventService.placeBid(id, itemId, amount);
            setBidAmounts(prev => ({ ...prev, [itemId]: '' }));
            await pollBids(); // refresh bids panel immediately
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to place bid');
        }
    };

    /* ── Accept Bid ─────────────────────────────────────────── */
    const handleAcceptBid = async (bidId) => {
        setAcceptingBid(bidId);
        try {
            await eventService.acceptBid(id, bidId);
            await pollBids();
            // Also refresh items
            const res = await eventService.getItems(id);
            if (res.success) setItems(res.data.items || []);
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to accept bid');
        } finally {
            setAcceptingBid(null);
        }
    };

    /* ── Decline Bid ────────────────────────────────────────── */
    const handleDeclineBid = async (bidId) => {
        setDecliningBid(bidId);
        try {
            await eventService.declineBid(id, bidId);
            await pollBids();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to decline bid');
        } finally {
            setDecliningBid(null);
        }
    };

    /* ── Join Room ──────────────────────────────────────────── */
    const handleJoinRoom = async () => {
        setJoining(true);
        try {
            await eventService.joinLiveRoom(id);
            setHasJoined(true);
            const res = await eventService.getRoomState(id);
            if (res.success) setParticipants(res.data.participants || []);
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to join room.');
        } finally {
            setJoining(false);
        }
    };

    /* ── Link Product ───────────────────────────────────────── */
    const handleLinkProduct = async (e) => {
        e.preventDefault();
        setLinkError('');
        setLinkSuccess('');
        if (!linkInput.trim()) { setLinkError('Please enter a product URL or ID.'); return; }
        setLinking(true);
        try {
            // Parse: allow bare number (ad ID) or a URL
            let adId = null;
            const trimmed = linkInput.trim();
            if (/^\d+$/.test(trimmed)) {
                adId = parseInt(trimmed);
            } else {
                const match = trimmed.match(/\/(?:product|ad|advertisement)s?\/(\d+)/i)
                           || trimmed.match(/[?&]id=(\d+)/i)
                           || trimmed.match(/\/(\d+)\/?(?:\?.*)?$/);
                if (match) adId = parseInt(match[1]);
            }
            if (!adId) { setLinkError('Could not find a product ID in that URL. Try pasting just the ID number.'); setLinking(false); return; }

            const res = await eventService.linkProduct(id, adId);
            if (res.success) {
                setLinkSuccess(`✓ "${res.data?.item?.title || 'Product'}" added to Featured Items!`);
                setLinkInput('');
                // Add to local items immediately
                if (res.data?.item) {
                    setItems(prev => prev.some(i => i.id === res.data.item.id) ? prev : [res.data.item, ...prev]);
                }
                setTimeout(() => { setShowLinkModal(false); setLinkSuccess(''); }, 2000);
            }
        } catch (error) {
            setLinkError(error.response?.data?.message || 'Failed to link product.');
        } finally {
            setLinking(false);
        }
    };

    const formatTime = (isoString) => {
        if (!isoString) return '';
        return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const getItemImage = (images) => {
        try {
            const list = typeof images === 'string' ? JSON.parse(images) : images;
            return Array.isArray(list) ? list[0] : null;
        } catch { return null; }
    };

    /* ── Loading ─────────────────────────────────────────────── */
    if (!roomState) {
        return (
            <div className="er-loading">
                <div className="er-loading-spinner" />
                <p>Loading event room...</p>
            </div>
        );
    }

    /* ── Join Gate ───────────────────────────────────────────── */
    if (!hasJoined) {
        return (
            <div className="er-join-gate">
                <div className="er-join-card">
                    <div className="er-join-cover">
                        <img
                            src={roomState.thumbnail_url || roomState.cover_url || 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80'}
                            alt={roomState.title}
                        />
                        <div className="er-join-overlay">
                            <span className="er-live-badge">
                                <span className="er-pulse-dot" />LIVE
                            </span>
                        </div>
                    </div>
                    <div className="er-join-info">
                        {roomState.category_tag && <span className="er-category-chip">{roomState.category_tag}</span>}
                        <h2>{roomState.title}</h2>
                        <p className="er-join-heading">{roomState.heading}</p>
                        {roomState.description && <p className="er-join-desc">{roomState.description}</p>}
                        <div className="er-join-stats">
                            <span><Users size={14} /> {participants.length} in room</span>
                            {roomState.entry_fee > 0
                                ? <span className="er-fee-badge">Entry: £{parseFloat(roomState.entry_fee).toFixed(2)}</span>
                                : <span className="er-free-badge">Free Entry</span>}
                        </div>
                        <button className="er-join-btn" onClick={handleJoinRoom} disabled={joining}>
                            {joining ? 'Joining...' : '🔴 Join Live Room'}
                        </button>
                        <button className="er-cancel-btn" onClick={() => navigate('/social-clubs')}>
                            ← Back to Social Clubs
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    /* ── Main Room ───────────────────────────────────────────── */
    return (
        <div className="er-page">

            {/* ── Link Product Modal ──────────────────────────── */}
            {showLinkModal && (
                <div className="er-modal-overlay" onClick={() => setShowLinkModal(false)}>
                    <div className="er-modal" onClick={e => e.stopPropagation()}>
                        <div className="er-modal-header">
                            <div className="er-modal-title">
                                <Link2 size={18} />
                                <span>Feature a Product</span>
                            </div>
                            <button className="er-modal-close" onClick={() => setShowLinkModal(false)}>
                                <X size={18} />
                            </button>
                        </div>
                        <div className="er-modal-body">
                            <p className="er-modal-hint">
                                Paste a product URL from Roundbuy or enter the product ID directly.
                            </p>
                            <form onSubmit={handleLinkProduct}>
                                <div className="er-modal-input-wrap">
                                    <ExternalLink size={16} className="er-modal-input-icon" />
                                    <input
                                        type="text"
                                        className="er-modal-input"
                                        placeholder="e.g. http://localhost:3000/product/42  or  42"
                                        value={linkInput}
                                        onChange={e => { setLinkInput(e.target.value); setLinkError(''); }}
                                        autoFocus
                                    />
                                </div>
                                {linkError && <p className="er-modal-error">{linkError}</p>}
                                {linkSuccess && <p className="er-modal-success">{linkSuccess}</p>}
                                <button className="er-modal-submit" type="submit" disabled={linking || !linkInput.trim()}>
                                    {linking ? 'Adding...' : 'Add to Featured Items'}
                                </button>
                            </form>
                            <p className="er-modal-tip">
                                💡 The product will appear in the Featured Items panel for everyone in the room.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Banner ─────────────────────────────────────── */}
            <div className="er-banner">
                <button className="er-back-btn" onClick={() => navigate('/social-clubs')}>
                    <ChevronLeft size={18} />Social Clubs
                </button>
                <div className="er-banner-info">
                    <span className="er-live-badge"><span className="er-pulse-dot" />LIVE</span>
                    <h1 className="er-banner-title">{roomState.title}</h1>
                    {roomState.category_tag && <span className="er-banner-tag">{roomState.category_tag}</span>}
                </div>
                <div className="er-banner-stats">
                    <span className="er-stat"><Users size={15} />{participants.length} in room</span>
                    <button className="er-icon-btn"><Heart size={18} /></button>
                    <button className="er-icon-btn"><Share2 size={18} /></button>
                </div>
            </div>

            {/* ── Two-column layout ───────────────────────────── */}
            <div className="er-main">

                {/* LEFT: Featured Products */}
                <div className="er-products-panel">
                    <div className="er-panel-header">
                        <ShoppingBag size={18} />
                        <span>Featured Items</span>
                        <span className="er-item-count">{items.length}</span>
                        {/* Any joined participant can link a product */}
                        <button
                            className="er-add-item-btn"
                            onClick={() => { setShowLinkModal(true); setLinkError(''); setLinkSuccess(''); setLinkInput(''); }}
                        >
                            <Plus size={14} /> Link Product
                        </button>
                    </div>

                    <div className="er-products-list">
                        {items.length === 0 ? (
                            <div className="er-empty-state">
                                <Tag size={40} opacity={0.3} />
                                <p>No featured items yet.</p>
                                <p className="er-empty-sub">Click <strong>Link Product</strong> to feature a listing.</p>
                                <button
                                    className="er-add-item-btn er-add-item-btn--center"
                                    onClick={() => setShowLinkModal(true)}
                                >
                                    <Plus size={14} /> Link a Product
                                </button>
                            </div>
                        ) : (
                            items.map(item => {
                                const imgUrl = getItemImage(item.images);
                                const currentBid = item.current_highest_bid || item.starting_price || 0;
                                const isSold   = item.status === 'sold';
                                const isActive = item.status === 'active';
                                const isWinner = isSold && item.winner_id === user?.id;

                                return (
                                    <div key={item.id} className={`er-product-card ${isSold ? 'er-sold' : ''}`}>
                                        <div className="er-product-img-wrap">
                                            {imgUrl
                                                ? <img src={imgUrl} alt={item.title} />
                                                : <div className="er-product-img-placeholder"><ImageIcon size={32} opacity={0.3} /></div>
                                            }
                                            {isSold  && <span className="er-sold-badge">SOLD</span>}
                                            {isActive && item.bid_ends_at && <span className="er-closing-badge">Closing Soon</span>}
                                            {item.advertisement_id && (
                                                <a
                                                    href={`/product/${item.advertisement_id}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="er-product-link-btn"
                                                    title="View product page"
                                                >
                                                    <ExternalLink size={12} />
                                                </a>
                                            )}
                                        </div>
                                        <div className="er-product-info">
                                            <h4 className="er-product-title">{item.title}</h4>
                                            <div className="er-bid-row">
                                                <div>
                                                    <div className="er-bid-label">{item.current_highest_bid ? 'Current Bid' : 'Price'}</div>
                                                    <div className="er-bid-amount">£{parseFloat(currentBid).toFixed(2)}</div>
                                                </div>
                                            </div>

                                            {isActive ? (
                                                <div className="er-bid-action">
                                                    <input
                                                        type="number"
                                                        className="er-bid-input"
                                                        placeholder="£ Your bid"
                                                        value={bidAmounts[item.id] || ''}
                                                        onChange={e => setBidAmounts({ ...bidAmounts, [item.id]: e.target.value })}
                                                        min={parseFloat(currentBid) + 0.01}
                                                        step="0.01"
                                                    />
                                                    <button className="er-bid-btn" onClick={() => handlePlaceBid(item.id)}>
                                                        Bid Now
                                                    </button>
                                                </div>
                                            ) : isSold ? (
                                                <div className="er-sold-actions">
                                                    <span className="er-sold-label">Bidding Closed</span>
                                                    {isWinner && (
                                                        item.advertisement_id
                                                            ? <QuickBuyButton advertisementId={item.advertisement_id} buttonLabel="Pay & Claim Item" />
                                                            : <button className="er-claim-btn" onClick={() => navigate(`/checkout/delivery/event-${item.id}`)}>🎉 Pay & Claim Item</button>
                                                    )}
                                                </div>
                                            ) : (
                                                <button className="er-bid-btn" disabled style={{ opacity: 0.5, cursor: 'default' }}>Bidding Closed</button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* RIGHT: Group Chat + Bids & Offers panel */}
                <div className="er-chat-panel">
                    {/* Tab switcher */}
                    <div className="er-panel-tabs">
                        <button
                            className={`er-tab ${activeTab === 'chat' ? 'er-tab-active' : ''}`}
                            onClick={() => setActiveTab('chat')}
                        >
                            <MessageSquare size={15} />
                            Chat
                            <span className="er-tab-count">{messages.length}</span>
                        </button>
                        <button
                            className={`er-tab ${activeTab === 'bids' ? 'er-tab-active' : ''}`}
                            onClick={() => setActiveTab('bids')}
                        >
                            <Tag size={15} />
                            Bids & Offers
                            {roomBids.length > 0 && <span className="er-tab-count er-tab-count--accent">{roomBids.length}</span>}
                        </button>
                        <span className="er-poll-indicator" title="Auto-refreshing">● live</span>
                    </div>

                    {/* ── CHAT TAB ─────────────────────────────── */}
                    {activeTab === 'chat' && (
                        <>
                            <div className="er-chat-messages">
                                {messages.length === 0 && (
                                    <div className="er-chat-empty">
                                        <MessageSquare size={32} opacity={0.2} />
                                        <p>No messages yet. Say hi! 👋</p>
                                    </div>
                                )}
                                {messages.map(msg => (
                                    <div
                                        key={msg.id}
                                        className={[
                                            'er-msg',
                                            msg.user_id === user?.id ? 'er-msg-own' : '',
                                            msg.is_system ? 'er-msg-system' : '',
                                            msg.message_type === 'bid_update' ? 'er-msg-bid' : ''
                                        ].join(' ')}
                                    >
                                        {!msg.is_system && msg.user_id !== user?.id && (
                                            <div className="er-msg-sender">{msg.full_name}</div>
                                        )}
                                        <div className="er-msg-bubble">{msg.message}</div>
                                        <div className="er-msg-time">{formatTime(msg.created_at)}</div>
                                    </div>
                                ))}
                                <div ref={chatEndRef} />
                            </div>

                            <div className="er-chat-input-area">
                                <form className="er-chat-form" onSubmit={handleSendMessage}>
                                    <input
                                        type="text"
                                        className="er-chat-input"
                                        placeholder="Type a message..."
                                        value={newMessage}
                                        onChange={e => setNewMessage(e.target.value)}
                                        disabled={sending}
                                    />
                                    <button type="submit" className="er-chat-send" disabled={!newMessage.trim() || sending}>
                                        <Send size={18} />
                                    </button>
                                </form>
                            </div>
                        </>
                    )}

                    {/* ── BIDS & OFFERS TAB ───────────────────── */}
                    {activeTab === 'bids' && (
                        <div className="er-bids-panel">
                            {roomBids.length === 0 ? (
                                <div className="er-chat-empty">
                                    <Tag size={32} opacity={0.2} />
                                    <p>No bids placed yet.</p>
                                    <p className="er-empty-sub">Bids on featured items will appear here.</p>
                                </div>
                            ) : (
                                roomBids.map(bid => {
                                    const isOwner = items.some(it => it.id === bid.item_id && it.uploaded_by === user?.id);
                                    const itemSold = bid.item_status === 'sold';
                                    const isWinning = !!bid.is_winning_bid;
                                    return (
                                        <div key={bid.id} className={`er-bid-row ${isWinning ? 'er-bid-row--winning' : ''} ${itemSold ? 'er-bid-row--sold' : ''}`}>
                                            <div className="er-bid-avatar">
                                                {bid.bidder_avatar
                                                    ? <img src={bid.bidder_avatar} alt={bid.bidder_name} />
                                                    : <div className="er-bid-avatar-placeholder">{(bid.bidder_name || 'U')[0].toUpperCase()}</div>
                                                }
                                            </div>
                                            <div className="er-bid-info">
                                                <div className="er-bid-header">
                                                    <span className="er-bid-who">{bid.bidder_name || 'Anonymous'}</span>
                                                    {isWinning && !itemSold && <span className="er-bid-winning-badge">🏆 Top Bid</span>}
                                                    {itemSold && <span className="er-bid-sold-badge">✅ Accepted</span>}
                                                </div>
                                                <div className="er-bid-detail">
                                                    <span className="er-bid-item-label">{bid.item_title}</span>
                                                    <span className="er-bid-price">£{parseFloat(bid.bid_amount).toFixed(2)}</span>
                                                </div>
                                                <div className="er-bid-time">{formatTime(bid.created_at)}</div>
                                            </div>
                                            {/* Accept / Decline — only shown to item owner, only if item not sold */}
                                            {isOwner && !itemSold && (
                                                <div className="er-bid-actions">
                                                    <button
                                                        className="er-bid-accept-btn"
                                                        onClick={() => handleAcceptBid(bid.id)}
                                                        disabled={acceptingBid === bid.id || decliningBid === bid.id}
                                                        title="Accept this bid"
                                                    >
                                                        {acceptingBid === bid.id ? '…' : '✓'}
                                                    </button>
                                                    <button
                                                        className="er-bid-decline-btn"
                                                        onClick={() => handleDeclineBid(bid.id)}
                                                        disabled={acceptingBid === bid.id || decliningBid === bid.id}
                                                        title="Decline this bid"
                                                    >
                                                        {decliningBid === bid.id ? '…' : '✕'}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default EventRoom;

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, User as UserIcon } from 'lucide-react';
import messagingService from '../../services/messagingService';
import './ActionInbox.css';

const SELLING_FILTERS = ['All', 'Active', 'Offers', 'Sold', 'Scheduled', 'Picked up', 'Enquiry', 'Finished', 'Unread', 'Archived'];
const BUYING_FILTERS = ['All', 'Active', 'Offers', 'Bought', 'Scheduled', 'Picked up', 'Enquiry', 'Finished', 'Unread', 'Archived'];

const ActionInbox = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('selling');
    const [activeFilter, setActiveFilter] = useState('All');
    const [buyerMessages, setBuyerMessages] = useState([]);
    const [sellerMessages, setSellerMessages] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMessages = async () => {
            setLoading(true);
            try {
                const response = await messagingService.getActionCenterList(activeTab);
                if (response.data?.success) {
                    if (activeTab === 'buying') {
                        setBuyerMessages(response.data.data || []);
                    } else {
                        setSellerMessages(response.data.data || []);
                    }
                }
            } catch (error) {
                console.error('Failed to fetch action inbox messages:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchMessages();
    }, [activeTab]);

    const handleCardPress = (item) => {
        navigate(`/action-center/${item.conversationId}`, {
            state: {
                conversationId: item.conversationId,
                advertisementId: item.advertisementId,
                itemTitle: item.itemTitle,
                itemPrice: item.itemPrice,
                itemImage: item.itemImage,
                otherUserName: item.username,
                type: activeTab
            }
        });
    };

    const getFullImageUrl = (imagePath) => {
        if (!imagePath) return null;
        if (imagePath.startsWith('http')) return imagePath;
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        return `${apiUrl}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
    };

    const allMessages = activeTab === 'buying' ? buyerMessages : sellerMessages;
    const currentFilters = activeTab === 'buying' ? BUYING_FILTERS : SELLING_FILTERS;

    const filteredMessages = allMessages.filter(msg => {
        if (activeFilter === 'All') return true;
        return msg.filterCategories?.includes(activeFilter);
    });

    const switchTab = (tab) => {
        setActiveTab(tab);
        setActiveFilter('All');
    };

    const getActionLink = (actionText) => {
        if (!actionText) return '';
        const raw = actionText.replace('Action: ', '');
        if (raw === 'Provide item info!') return 'Answer Buyer enquiries!';
        if (raw === 'Make a new Offer!') return 'Make Offer!';
        if (raw === 'See Offer!') return 'See Offer!';
        if (raw === 'Pay to confirm Deal!') return 'Purchase Item!';
        return raw;
    };

    return (
        <div className="inbox-root">
            {/* Tabs */}
            <div className="inbox-tabs">
                <button
                    className={`inbox-tab-btn ${activeTab === 'selling' ? 'active' : ''}`}
                    onClick={() => switchTab('selling')}
                >
                    {activeTab === 'selling' && <span className="inbox-tab-dot" />}
                    Selling ({sellerMessages.length})
                </button>
                <button
                    className={`inbox-tab-btn ${activeTab === 'buying' ? 'active' : ''}`}
                    onClick={() => switchTab('buying')}
                >
                    {activeTab === 'buying' && <span className="inbox-tab-dot" />}
                    Buying ({buyerMessages.length})
                </button>
            </div>

            {/* Filter Chips */}
            <div className="inbox-filters">
                {currentFilters.map(filter => (
                    <button
                        key={filter}
                        className={`inbox-chip ${activeFilter === filter ? 'active' : ''}`}
                        onClick={() => setActiveFilter(filter)}
                    >
                        {filter}
                    </button>
                ))}
            </div>

            {/* Message List */}
            {loading ? (
                <div className="inbox-loading">Loading...</div>
            ) : filteredMessages.length === 0 ? (
                <div className="inbox-empty">No items match this filter.</div>
            ) : (
                <div className="inbox-list">
                    {filteredMessages.map((item) => {
                        const imageUrl = getFullImageUrl(item.itemImage);
                        const userAvatarUrl = getFullImageUrl(item.userAvatar);
                        const actionLink = getActionLink(item.actionText);

                        return (
                            <div
                                key={item.id || item.conversationId}
                                className="inbox-card"
                                onClick={() => handleCardPress(item)}
                            >
                                {/* Left: Product image + user avatar */}
                                <div className="inbox-card-image-section">
                                    <div className="inbox-product-img">
                                        {imageUrl ? (
                                            <img src={imageUrl} alt={item.itemTitle || 'Item'} />
                                        ) : (
                                            <div className="inbox-img-placeholder" />
                                        )}
                                    </div>
                                    <div className="inbox-user-avatar">
                                        {userAvatarUrl ? (
                                            <img src={userAvatarUrl} alt={item.username || 'User'} />
                                        ) : (
                                            <UserIcon size={14} color="#fff" />
                                        )}
                                    </div>
                                </div>

                                {/* Middle: Info */}
                                <div className="inbox-card-info">
                                    <p className="inbox-item-title">{item.itemTitle || 'Item'}</p>
                                    <p className="inbox-username">{item.username || 'User'}</p>
                                    {item.statusText && (
                                        <p className="inbox-status-text">{item.statusText}</p>
                                    )}
                                    {item.stepNumber && (
                                        <p className="inbox-step-number">{item.stepNumber}</p>
                                    )}
                                </div>

                                {/* Right: Time + Action link */}
                                <div className="inbox-card-action">
                                    {item.timestamp && (
                                        <span className="inbox-timestamp">{item.timestamp}</span>
                                    )}
                                    {actionLink && (
                                        <span className="inbox-action-link">{actionLink}</span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ActionInbox;

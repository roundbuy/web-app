import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from '../../../context/TranslationContext';
import { 
    Bell, 
    MessageSquare, 
    CheckCheck, 
    Trash2, 
    ChevronRight, 
    Info, 
    AlertCircle, 
    Tag, 
    Lightbulb, 
    FileText, 
    Inbox,
    Loader2,
    Calendar,
    Clock,
    User,
    Shield,
    Flag,
    AlertTriangle
} from 'lucide-react';
import notificationService from '../../../services/notificationService';
import messagingService from '../../../services/messagingService';
import './NotificationCenter.css';

const NotificationCenter = () => {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState('notifications'); // 'notifications' or 'chat'
    const [activeFilter, setActiveFilter] = useState('All');
    const [notifications, setNotifications] = useState([]);
    const [conversations, setConversations] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [unreadCount, setUnreadCount] = useState(0);
    const [chatUnreadCount, setChatUnreadCount] = useState(0);

    const filters = [
        { key: 'All', label: t('All') },
        { key: 'Buyer', label: t('Buyer') },
        { key: 'Seller', label: t('Seller') },
        { key: 'Reco', label: t('Recomd.') },
        { key: 'Alerts', label: t('Alerts') },
        { key: 'Updates', label: t('Updates') },
        { key: 'Unread', label: t('Unread') },
        { key: 'Invoices', label: t('Invoices') },
        { key: 'Archived', label: t('Archived') }
    ];

    useEffect(() => {
        fetchData();
        fetchUnreadCounts();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'notifications') {
                const response = await notificationService.getNotifications();
                if (response.data?.success) {
                    setNotifications(response.data.notifications || []);
                    if (response.data.notifications?.length > 0 && !selectedItem) {
                        setSelectedItem(response.data.notifications[0]);
                    }
                }
            } else {
                const response = await messagingService.getConversations();
                if (response.data?.success) {
                    setConversations(response.data.conversations || []);
                    if (response.data.conversations?.length > 0 && !selectedItem) {
                        setSelectedItem(response.data.conversations[0]);
                    }
                    // Update chat unread count based on actual response
                    const totalChatUnread = (response.data.conversations || []).reduce((acc, conv) => acc + (conv.unread_count || 0), 0);
                    setChatUnreadCount(totalChatUnread);
                }
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUnreadCounts = async () => {
        try {
            const notifResponse = await notificationService.getUnreadCount();
            if (notifResponse.data?.success) {
                setUnreadCount(notifResponse.data.unreadCount);
            }
        } catch (error) {
            console.error('Error fetching unread counts:', error);
        }
    };

    const handleTabChange = (tab) => {
        if (tab === activeTab) return;
        setActiveTab(tab);
        setActiveFilter('All');
        setSelectedItem(null);
    };

    const handleItemSelect = (item) => {
        setSelectedItem(item);
        if (activeTab === 'notifications' && !item.is_read) {
            markAsRead(item.user_notification_id);
        }
    };

    const handleAction = (item) => {
        if (activeTab === 'chat') {
            window.location.href = `/chat/${item.id}`;
            return;
        }

        const actionType = item.action_type;
        const actionData = typeof item.action_data === 'string' ? JSON.parse(item.action_data) : item.action_data;

        if (!actionType || !actionData) return;

        if (actionType === 'open_screen') {
            switch (actionData.screen) {
                case 'ProductDetails':
                    window.location.href = `/product/${actionData.params?.id || actionData.params?.advertisementId}`;
                    break;
                case 'ProductChat':
                    window.location.href = `/chat/${actionData.params?.conversationId}`;
                    break;
                case 'MyAds':
                    window.location.href = '/settings/my-ads';
                    break;
                case 'Offers':
                    window.location.href = '/settings/manage-offers';
                    break;
                case 'Resolutions':
                    window.location.href = '/settings/resolutions';
                    break;
                default:
                    console.log('Unhandled screen navigation:', actionData.screen);
            }
        } else if (actionType === 'open_url' && actionData.url) {
            window.location.href = actionData.url;
        }
    };

    const getImageUrl = (image) => {
        if (!image) return null;
        if (image.startsWith('http')) return image;
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        return `${apiUrl}${image.startsWith('/') ? '' : '/'}${image}`;
    };

    const markAsRead = async (id) => {
        try {
            await notificationService.markAsRead(id);
            setNotifications(prev => prev.map(n => 
                n.user_notification_id === id ? { ...n, is_read: 1 } : n
            ));
            fetchUnreadCounts();
        } catch (error) {
            console.error('Error marking as read:', error);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await notificationService.markAllAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
            setUnreadCount(0);
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        
        if (diffMins < 1) return t('Just now');
        if (diffMins < 60) return `${diffMins}m`;
        if (diffHours < 24) return `${diffHours}h`;
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    const getPriorityLayer = (notif) => {
        // Map priority to CSS class and label
        // high -> red (Alert), medium -> yellow (Reminder), low -> green (Info)
        const p = (notif.priority || 'low').toLowerCase();
        if (p === 'high' || notif.type?.includes('alert') || notif.type?.includes('security')) {
            return { class: 'nc-priority-high', label: t('Alert notifications') };
        }
        if (p === 'medium' || notif.type?.includes('promo') || notif.type?.includes('reward')) {
            return { class: 'nc-priority-medium', label: t('Reminder notification') };
        }
        return { class: 'nc-priority-low', label: t('Info notifications') };
    };

    const getFilteredItems = () => {
        if (activeTab === 'chat') {
            let filtered = conversations;
            if (activeFilter === 'Unread') {
                filtered = filtered.filter(c => c.unread_count > 0);
            }
            return filtered;
        }

        let filtered = notifications;
        if (activeFilter === 'Unread') {
            filtered = filtered.filter(n => !n.is_read);
        } else if (activeFilter === 'Alerts') {
            filtered = filtered.filter(n => getPriorityLayer(n).class === 'nc-priority-high');
        } else if (activeFilter === 'Invoices') {
            filtered = filtered.filter(n => n.type?.includes('invoice') || n.type?.includes('billing'));
        } else if (activeFilter === 'Buyer') {
            filtered = filtered.filter(n => n.type?.includes('buyer'));
        } else if (activeFilter === 'Seller') {
            filtered = filtered.filter(n => n.type?.includes('seller'));
        }
        // ... more filter logic as needed
        return filtered;
    };

    const getNotificationIcon = (item) => {
        const type = (item.type || '').toLowerCase();
        const title = (item.title || '').toLowerCase();
        
        if (type.includes('dispute') || title.includes('dispute')) {
            return { icon: <Shield size={24} color="#fff" />, class: 'nc-type-dispute' };
        }
        if (type.includes('issue') || title.includes('issue')) {
            return { icon: <MessageSquare size={24} color="#fff" />, class: 'nc-type-issue' };
        }
        if (type.includes('claim') || title.includes('claim')) {
            return { icon: <Flag size={24} color="#fff" />, class: 'nc-type-claim' };
        }
        if (type.includes('alert') || title.includes('alert')) {
            return { icon: <AlertTriangle size={24} color="#fff" />, class: 'nc-type-alert' };
        }
        return { icon: <Bell size={24} color="#fff" />, class: 'nc-type-default' };
    };

    const renderNotificationItem = (item, isSelected) => {
        const priority = getPriorityLayer(item);
        const typeConfig = getNotificationIcon(item);
        
        return (
            <div 
                key={item.user_notification_id}
                className={`nc-list-item ${priority.class} ${typeConfig.class} ${isSelected ? 'selected' : ''} ${!item.is_read ? 'unread' : ''}`}
                onClick={() => handleItemSelect(item)}
            >
                <div className="nc-priority-block">
                    {typeConfig.icon}
                </div>
                <div className="nc-item-inner">
                    <div className="nc-item-header">
                        <span className="nc-item-title">{item.title}</span>
                        <span className="nc-item-time">{formatTime(item.created_at)}</span>
                    </div>
                    <p className="nc-item-message">{item.message}</p>
                    <div className="nc-item-footer">
                        <span className="nc-priority-label">{priority.label}</span>
                        <span className="nc-action-link" onClick={(e) => {
                            e.stopPropagation();
                            handleAction(item);
                        }}>
                            {item.action_text || t('View Details')}
                        </span>
                    </div>
                </div>
            </div>
        );
    };

    const renderChatItem = (item, isSelected) => {
        return (
            <div 
                key={item.id}
                className={`nc-list-item nc-chat-item ${isSelected ? 'selected' : ''}`}
                onClick={() => handleItemSelect(item)}
            >
                <div className="nc-item-inner" style={{ paddingLeft: '20px' }}>
                    <div className="nc-item-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div className="nc-avatar">
                                {item.other_party_avatar ? (
                                    <img src={getImageUrl(item.other_party_avatar)} alt={item.other_party_name} className="nc-avatar-img" />
                                ) : (
                                    <User size={20} />
                                )}
                            </div>
                            <div>
                                <span className="nc-item-title">{item.other_party_name || t('User')}</span>
                                <div className="nc-item-subtitle" style={{ fontSize: '12px', color: '#666' }}>{item.advertisement_title}</div>
                            </div>
                        </div>
                        <span className="nc-item-time">{formatTime(item.last_message_at)}</span>
                    </div>
                    <p className="nc-item-message">{item.last_message}</p>
                    <div className="nc-item-footer">
                        {item.unread_count > 0 && (
                            <span className="nc-count-dot" style={{ position: 'static', transform: 'none' }}>
                                {item.unread_count}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="notification-center">
            {/* Header */}
            <div className="nc-header">
                <div className="nc-tabs">
                    <button 
                        className={`nc-tab ${activeTab === 'notifications' ? 'active' : ''} ${unreadCount > 0 ? 'has-unread' : ''}`}
                        onClick={() => handleTabChange('notifications')}
                    >
                        <span>{t('Notifications')}</span>
                        <span className="nc-count">({unreadCount})</span>
                    </button>
                    <button 
                        className={`nc-tab ${activeTab === 'chat' ? 'active' : ''} ${chatUnreadCount > 0 ? 'has-unread' : ''}`}
                        onClick={() => handleTabChange('chat')}
                    >
                        <span>{t('Chat')}</span>
                        <span className="nc-count">({chatUnreadCount})</span>
                    </button>
                </div>
                <div className="nc-actions">
                    <button className="nc-action-btn" onClick={handleMarkAllRead}>
                        <CheckCheck size={18} />
                        <span>{t('Mark all as read')}</span>
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="nc-filters">
                {filters.map(filter => (
                    <button 
                        key={filter.key}
                        className={`nc-filter-chip ${activeFilter === filter.key ? 'active' : ''}`}
                        onClick={() => setActiveFilter(filter.key)}
                    >
                        {filter.label}
                    </button>
                ))}
            </div>

            <div className="nc-main-container">
                {/* List Pane */}
                <div className="nc-list-pane">
                    {loading ? (
                        <div className="nc-loading-container"><Loader2 className="nc-spinner" /></div>
                    ) : getFilteredItems().length === 0 ? (
                        <div className="nc-empty-state">
                            <Inbox size={48} />
                            <h3>{t('No notifications yet')}</h3>
                            <p>{t("You'll see updates here when you receive them")}</p>
                        </div>
                    ) : (
                        getFilteredItems().map(item => (
                            activeTab === 'notifications' 
                                ? renderNotificationItem(item, (selectedItem?.user_notification_id === item.user_notification_id))
                                : renderChatItem(item, (selectedItem?.id === item.id))
                        ))
                    )}
                </div>

                {/* Detail Pane */}
                <div className="nc-detail-pane">
                    {selectedItem ? (
                        <div className="nc-detail-container">
                            {activeTab === 'notifications' ? (
                                <div className={`nc-detail-card ${getPriorityLayer(selectedItem).class} ${getNotificationIcon(selectedItem).class}`}>
                                    <div className="nc-detail-priority-block">
                                        {getNotificationIcon(selectedItem).icon}
                                    </div>
                                    <div className="nc-detail-main">
                                        <div className="nc-detail-header-row">
                                            <h3 className="nc-detail-title">{selectedItem.title}</h3>
                                            <span className="nc-detail-time">{new Date(selectedItem.created_at).toLocaleString()}</span>
                                        </div>
                                        <div className="nc-detail-body">
                                            <p className="nc-detail-message">{selectedItem.message}</p>
                                        </div>
                                        <div className="nc-detail-footer">
                                            <span className="nc-detail-priority-text">
                                                {getPriorityLayer(selectedItem).label}
                                            </span>
                                            <button className="nc-detail-cta" onClick={() => handleAction(selectedItem)}>
                                                {selectedItem.action_text || t('View Details')}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="nc-detail-card" style={{ borderColor: 'var(--nc-blue)' }}>
                                    <div className="nc-detail-priority-block" style={{ backgroundColor: 'var(--nc-blue)' }} />
                                    <div className="nc-detail-main">
                                        <div className="nc-detail-header-row">
                                            <h3 className="nc-detail-title">{selectedItem.advertisement_title || t('Chat Session')}</h3>
                                            <span className="nc-detail-time">{formatTime(selectedItem.last_message_at)}</span>
                                        </div>
                                        <div className="nc-detail-body">
                                            <p className="nc-detail-user" style={{ fontWeight: '600', marginBottom: '8px', fontSize: '14px', color: '#666' }}>
                                                {t('With')}: {selectedItem.other_party_name}
                                            </p>
                                            <p className="nc-detail-message">{selectedItem.last_message}</p>
                                        </div>
                                        <div className="nc-detail-footer">
                                            <button className="nc-detail-cta" onClick={() => handleAction(selectedItem)}>
                                                {t('Open Full Chat')}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="nc-empty-state">
                            <Bell size={48} />
                            <p>{t('Select a notification or chat to view details')}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default NotificationCenter;


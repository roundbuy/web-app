import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
    User as UserIcon, Shield, Lock, CreditCard, Wallet as WalletIcon, HelpCircle, Globe, 
    Bell, Flag, FileText, LogOut, Camera, ChevronRight, Megaphone, Tag, Mail, 
    MessageSquare, Calendar, Eye, MapPin, MessageCircle, Heart, Gift, Info, Star, Share2, Users, ShieldCheck, TrendingUp, Landmark, Truck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../context/TranslationContext';
import userService from '../../services/userService';
import './UnifiedSidebar.css';

const UnifiedSidebar = ({ currentTabId, customContent }) => {
    const { user, logout } = useAuth();
    const { t, currentLanguage } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();

    // Determine initial tab based on current path
    const [activeCategory, setActiveCategory] = useState(
        location.pathname.startsWith('/account') ? 'account' : 'settings'
    );

    useEffect(() => {
        if (location.pathname.startsWith('/account')) {
            setActiveCategory('account');
        } else if (location.pathname.startsWith('/settings') || location.pathname === '/postage') {
            setActiveCategory('settings');
        }
    }, [location.pathname]);

    const userData = {
        name: user?.full_name || user?.name || 'User',
        username: user?.username || user?.email?.split('@')[0] || 'user',
        memberId: user?.id?.toString() || 'N/A',
        appVersion: 'Version 1.7',
        profileImage: user?.profile_image || null,
        language: 'ENG'
    };

    const accountItems = [
        { id: 'personal-info', title: t('account.personal_info', 'Personal information'), icon: UserIcon, path: '/account/personal-info' },
        { id: 'privacy', title: t('account.privacy', 'Privacy & Account'), icon: Shield, path: '/account/privacy' },
        { id: 'security', title: t('account.login_security', 'Login & security'), icon: Lock, path: '/account/security' },
        { id: 'billing', title: t('account.billing', 'Billing & payments'), icon: CreditCard, path: '/account/billing' },
        { 
            id: 'kyc', 
            title: 'KYC Verification', 
            icon: ShieldCheck, 
            path: '/account/kyc',
            locked: false
        },
        { 
            id: 'kyb', 
            title: 'KYB Verification', 
            icon: Landmark, 
            path: '/account/kyb',
            locked: false
        },
        { id: 'wallet', title: t('account.wallet', 'My Wallet'), icon: WalletIcon, path: '/account/wallet' },
        { id: 'support', title: t('account.support', 'Customer support'), icon: HelpCircle, path: '/account/support' },
        { id: 'country', title: t('account.country_settings', 'Country settings'), icon: Globe, path: '/account/country' },
        { id: 'notifications-account', title: t('profile.notifications', 'Notifications'), icon: Bell, path: '/account/notifications' },
        { id: 'report', title: t('account.report_content', 'Report content'), icon: Flag, path: '/account/report' },
        { id: 'legal', title: t('account.legal_info', 'Legal info'), icon: FileText, path: '/account/legal' },
        { id: 'logout', title: t('auth.logout', 'Logout'), icon: LogOut, isLogout: true },
    ];

    const settingsItems = [
        { id: 'my-ads', title: 'My Listings', icon: Megaphone, path: '/settings/my-ads' },
        { id: 'manage-offers', title: 'Manage offers', icon: Tag, path: '/settings/manage-offers' },
        { id: 'action-inbox', title: 'Action Inbox', icon: Mail, path: '/settings/action-inbox' },
        { id: 'action-center', title: 'Action Center', icon: MessageSquare, badge: 2, path: '/settings/action-center' },
        { id: 'pick-ups', title: 'Pick Ups', icon: Calendar, path: '/settings/pick-ups' },
        { id: 'visibility-boosts', title: 'Visibility Boosts', icon: Eye, path: '/settings/visibility-boosts' },
        { id: 'locations', title: 'My locations', icon: MapPin, path: '/settings/locations' },
        { id: 'postage', title: 'Postage & Shipping', icon: Truck, path: '/postage' },
        { id: 'memberships', title: 'Membership', icon: CreditCard, path: '/settings/memberships' },
        { id: 'resolutions', title: 'My Resolutions', icon: HelpCircle, path: '/settings/resolutions' },
        { id: 'feedbacks', title: t('account.feedbacks', 'Feedbacks'), icon: MessageCircle, path: '/settings/feedbacks' },
        { id: 'favourites', title: t('profile.favorites', 'Favourites'), icon: Heart, path: '/settings/favourites' },
        { id: 'rewards', title: 'My Rewards', icon: Gift, path: '/settings/rewards' },
        { id: 'analytics', title: 'Profit Meters', icon: TrendingUp, path: '/settings/analytics' },
        { id: 'social-clubs', title: 'Social Clubs', icon: Users, path: '/social-clubs' },
        { id: 'notifications', title: 'Notification & Chat center', icon: Bell, badge: 2, path: '/settings/notifications' },
        { id: 'notification-settings', title: 'Notification Settings', icon: Info, path: '/settings/notification-settings' },
        { id: 'review', title: t('account.review', 'Review'), icon: Star, path: '/settings/review' },
        { id: 'share', title: t('account.share', 'Share'), icon: Share2, path: '/settings/share' },
    ];

    const handleLogout = async () => {
        if (window.confirm(t('account.logout_confirm', 'Are you sure you want to logout?'))) {
            try {
                await logout();
                navigate('/login');
            } catch (error) {
                console.error('Logout error:', error);
            }
        }
    };

    const getApiUrl = (imagePath) => {
        if (!imagePath) return null;
        if (imagePath.startsWith('http')) return imagePath;
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        return `${apiUrl}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
    };

    const items = activeCategory === 'account' ? accountItems : settingsItems;

    // Special case for Customer Support page
    if (customContent) {
        return (
            <aside className="settings-sidebar custom-sidebar">
                {customContent}
            </aside>
        );
    }

    return (
        <aside className="settings-sidebar">
            {/* Profile Header */}
            <div className="sidebar-profile-header">
                <div className="sidebar-avatar-wrapper" onClick={() => navigate('/account/personal-info')}>
                    {userData.profileImage ? (
                        <img
                            src={getApiUrl(userData.profileImage)}
                            alt={userData.name}
                            className="sidebar-profile-img"
                        />
                    ) : (
                        <div className="sidebar-profile-placeholder">
                            <UserIcon size={28} color="#9ca3af" />
                        </div>
                    )}
                    <div className="sidebar-edit-badge">
                        <Camera size={12} color="#fff" />
                    </div>
                </div>
                <div className="sidebar-profile-text">
                    <p className="sidebar-profile-name">{userData.name}</p>
                    <p className="sidebar-profile-username">@{userData.username}</p>
                </div>
            </div>

            {/* Category Tabs */}
            <div className="sidebar-tabs">
                <button 
                    className={`sidebar-tab ${activeCategory === 'account' ? 'active' : ''}`}
                    onClick={() => setActiveCategory('account')}
                >
                    {t('User Account')}
                </button>
                <button 
                    className={`sidebar-tab ${activeCategory === 'settings' ? 'active' : ''}`}
                    onClick={() => setActiveCategory('settings')}
                >
                    {t('User Settings')}
                </button>
            </div>

            {/* Menu Items */}
            <div className="sidebar-scroll-area">
                <div className="sidebar-menu-list">
                    {items.map(item => {
                        const Icon = item.icon;
                        const isActive = currentTabId === item.id || (item.id === 'notifications-account' && currentTabId === 'notifications');

                        if (item.isLogout) {
                            return (
                                <button
                                    key={item.id}
                                    className="sidebar-menu-item logout-item"
                                    onClick={handleLogout}
                                >
                                    <div className="sidebar-item-left">
                                        <Icon size={20} className="icon-danger" />
                                        <span className="sidebar-item-title">{item.title}</span>
                                    </div>
                                </button>
                            );
                        }

                        return (
                            <button
                                key={item.id}
                                className={`sidebar-menu-item ${isActive ? 'active' : ''} ${item.locked ? 'locked' : ''}`}
                                onClick={() => !item.locked && navigate(item.path)}
                                title={item.locked ? 'Reach $1000 in sales to unlock' : ''}
                            >
                                <div className="sidebar-item-left">
                                    <Icon size={20} className={item.locked ? 'icon-locked' : 'icon-normal'} />
                                    <span className="sidebar-item-title">{item.title}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    {item.badge > 0 && (
                                        <span className="sidebar-badge">{item.badge}</span>
                                    )}
                                    {item.locked ? (
                                        <Lock size={14} color="#9ca3af" />
                                    ) : (
                                        <ChevronRight size={16} color="#9ca3af" />
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Footer */}
            <div className="sidebar-footer">
                <div className="sidebar-footer-info">
                    <div className="footer-info-row">
                        <span className="footer-label">{t('account.member_id', 'Member ID')}</span>
                        <span className="footer-value">{userData.memberId}</span>
                    </div>
                    <div className="footer-info-row">
                        <span className="footer-label">{t('account.app_name', 'RoundBuy App')}</span>
                        <span className="footer-value">{userData.appVersion}</span>
                    </div>

                    <div className="sidebar-language-indicator">
                        <span className="language-indicator-text">
                            {t('settings.language', 'Language')}: {currentLanguage?.toUpperCase() || 'ENG'}
                        </span>
                    </div>
                </div>
                <p className="sidebar-copyright">
                    {t('account.copyright', '© 2020-2026 RoundBuy Inc ®')}
                </p>
            </div>
        </aside>
    );
};

export default UnifiedSidebar;

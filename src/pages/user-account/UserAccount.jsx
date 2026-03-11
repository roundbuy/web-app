import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../context/TranslationContext';
import { ChevronRight, Camera, User as UserIcon } from 'lucide-react';
import './UserAccount.css';

const UserAccount = () => {
    const { user, logout } = useAuth();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();

    // Determine active tab based on route pathname (/account vs /settings)
    // Default to 'account' if it doesn't clearly match 'settings'
    const activeTab = location.pathname.includes('/settings') ? 'settings' : 'account';

    const userData = {
        name: user?.full_name || user?.name || 'User',
        username: user?.username || user?.email?.split('@')[0] || 'user',
        memberId: user?.id?.toString() || 'N/A',
        appVersion: 'Version 1.7',
        profileImage: user?.profile_image || null,
        language: 'ENG'
    };

    const handleTabChange = (tab) => {
        if (tab === 'account') {
            navigate('/account');
        } else {
            navigate('/settings');
        }
    };

    const handleLogout = async () => {
        if (window.confirm(t('account.logout_confirm', 'Are you sure you want to logout?'))) {
            try {
                await logout();
                navigate('/login');
            } catch (error) {
                console.error('Logout error:', error);
                alert(t('account.logout_failed', 'Failed to logout. Please try again.'));
            }
        }
    };

    // The exact menu items imported from the mobile app's UserAccountScreen.js
    const menuItems = {
        account: [
            { id: 1, route: '/account/personal-info', title: t('account.personal_info', 'Personal information'), icon: 'person-outline' },
            { id: 2, route: '/account/privacy', title: t('account.privacy', 'Privacy & Account'), icon: 'shield-checkmark-outline' },
            { id: 3, route: '/account/security', title: t('account.login_security', 'Login & security'), icon: 'lock-closed-outline' },
            { id: 4, route: '/account/billing', title: t('account.billing', 'Billing & payments'), icon: 'card-outline' },
            { id: 5, route: '/account/wallet', title: t('account.wallet', 'My Wallet'), icon: 'wallet-outline' },
            { id: 6, route: '/account/support', title: t('account.support', 'Customer support'), icon: 'help-circle-outline' },
            { id: 7, route: '/account/country', title: t('account.country_settings', 'Country settings'), icon: 'globe-outline' },
            { id: 8, route: '/account/notifications', title: t('profile.notifications', 'Notifications'), icon: 'notifications-outline' },
            { id: 9, route: '/account/report', title: t('account.report_content', 'Report content'), icon: 'flag-outline' },
            { id: 10, route: '/account/legal', title: t('account.legal_info', 'Legal info'), icon: 'document-text-outline' },
            { id: 11, route: 'logout', title: t('auth.logout', 'Logout'), icon: 'log-out-outline', isLogout: true },
        ],
        settings: [
            { id: 1, route: '/my-ads', title: 'My Listings', icon: 'megaphone-outline' },
            { id: 2, route: '/manage-offers', title: 'Manage offers', icon: 'pricetag-outline' },
            { id: 14, route: '/action-inbox', title: 'Action Inbox', icon: 'mail-unread-outline' },
            { id: 13, route: '/action-center', title: 'Action Center', icon: 'chatbubbles-outline', badge: 2 },
            { id: 12, route: '/pick-ups', title: 'Pick Ups', icon: 'calendar-outline' },
            { id: 4, route: '/visibility-boosts', title: 'Visibility Boosts', icon: 'eye-outline' },
            { id: 5, route: '/locations', title: 'My locations', icon: 'location-outline' },
            { id: 6, route: '/memberships', title: 'Membership', icon: 'card-outline' },
            { id: 3, route: '/resolutions', title: 'My Resolutions', icon: 'help-circle-outline', badge: 0 },
            { id: 7, route: '/feedbacks', title: t('account.feedbacks', 'Feedbacks'), icon: 'chatbubble-outline' },
            { id: 8, route: '/favourites', title: t('profile.favorites', 'Favourites'), icon: 'heart-outline' },
            { id: 9, route: '/rewards', title: 'My Rewards', icon: 'gift-outline' },
            { id: 10, route: '/review', title: t('account.review', 'Review'), icon: 'star-outline' },
            { id: 11, route: '/share', title: t('account.share', 'Share'), icon: 'share-social-outline' },
        ],
    };

    // A simple function to map Ionicons name to a fallback since we might not have all svgs locally,
    // though for web it's common to use an icon library like Phosphor or Lucide. 
    // We will render the icon name for now as a data attribute and use Lucide icons where possible.
    const renderIcon = (iconName) => {
        // Simplified mapping from Ionicon names to Lucide icons
        const iconMap = {
            'person-outline': 'User',
            'shield-checkmark-outline': 'Shield',
            'lock-closed-outline': 'Lock',
            'card-outline': 'CreditCard',
            'wallet-outline': 'Wallet',
            'help-circle-outline': 'HelpCircle',
            'globe-outline': 'Globe',
            'notifications-outline': 'Bell',
            'flag-outline': 'Flag',
            'document-text-outline': 'FileText',
            'log-out-outline': 'LogOut',

            'megaphone-outline': 'Megaphone',
            'pricetag-outline': 'Tag',
            'mail-unread-outline': 'MailUnread',
            'chatbubbles-outline': 'MessageSquare',
            'calendar-outline': 'Calendar',
            'eye-outline': 'Eye',
            'location-outline': 'MapPin',
            'chatbubble-outline': 'MessageCircle',
            'heart-outline': 'Heart',
            'gift-outline': 'Gift',
            'star-outline': 'Star',
            'share-social-outline': 'Share2'
        };

        const mappedName = iconMap[iconName] || 'Circle';

        // This is a placeholder since we can't dynamically import Lucide icons perfectly without a map
        // but this accurately represents the visual space. We'll style it via CSS to look like the mobile app
        return <div className="menu-icon-placeholder" data-icon={iconName}></div>;
    };

    if (!user) {
        return (
            <div className="container account-container auth-prompt">
                <h2>Please log in to view your account details</h2>
                <button className="btn-primary" onClick={() => navigate('/login')}>Log In</button>
            </div>
        );
    }

    return (
        <div className="account-page-wrapper">
            <div className="container account-container">

                <div className="account-header">
                    <button className="back-btn" onClick={() => navigate(-1)}>
                        <ChevronRight size={24} style={{ transform: 'rotate(180deg)' }} />
                    </button>
                    <h1 className="page-title">{activeTab === 'account' ? 'User account' : 'User settings'}</h1>
                    <div style={{ width: 40 }}></div> {/* Empty slot for flex balance */}
                </div>

                <div className="account-content-wrapper">

                    {/* User Profile Section */}
                    <div className="user-profile-section">
                        <div className="avatar-wrapper" onClick={() => navigate('/account/personal-info')}>
                            {userData.profileImage ? (
                                <img src={userData.profileImage} alt="Profile" className="profile-img" />
                            ) : (
                                <UserIcon size={40} className="profile-placeholder-icon" color="#505050" />
                            )}
                            <div className="edit-badge">
                                <Camera size={14} color="#fff" />
                            </div>
                        </div>
                        <div className="profile-text">
                            <h2 className="profile-name">{userData.name}</h2>
                            <p className="profile-username">{userData.username}</p>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="account-tabs">
                        <button
                            className={`tab-btn ${activeTab === 'account' ? 'active' : ''}`}
                            onClick={() => handleTabChange('account')}
                        >
                            User account
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
                            onClick={() => handleTabChange('settings')}
                        >
                            User settings
                        </button>
                    </div>

                    {/* Menu List */}
                    <div className="menu-list">
                        {menuItems[activeTab].map((item) => (
                            <button
                                key={item.id}
                                className={`menu-list-item ${item.isLogout ? 'logout-item' : ''}`}
                                onClick={() => item.isLogout ? handleLogout() : navigate(item.route)}
                            >
                                <div className="menu-item-left">
                                    {renderIcon(item.icon)}
                                    <span className="menu-item-title">{item.title}</span>
                                    {item.badge > 0 && (
                                        <span className="badge">{item.badge}</span>
                                    )}
                                </div>
                                <ChevronRight size={20} color="#c0c0c0" />
                            </button>
                        ))}
                    </div>

                    {/* Footer - Only visible on 'account' tab */}
                    {activeTab === 'account' && (
                        <div className="account-footer">
                            <div className="footer-details">
                                <span className="footer-label">Member ID</span>
                                <span className="footer-value">{userData.memberId}</span>

                                <span className="footer-label" style={{ marginTop: '8px' }}>RoundBuy App</span>
                                <span className="footer-value">{userData.appVersion}</span>

                                <div className="language-badge">
                                    Language: {userData.language}
                                </div>
                            </div>

                            <div className="copyright">
                                © 2020-2026, RoundBuy Inc ®
                            </div>
                        </div>
                    )}

                    {/* Simple footer for settings */}
                    {activeTab === 'settings' && (
                        <div className="account-footer">
                            <div className="copyright">
                                © 2020-2026 RoundBuy Inc ®
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserAccount;

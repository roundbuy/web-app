import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../context/TranslationContext';
import { 
    User as UserIcon, Shield, Lock, CreditCard, Wallet as WalletIcon, HelpCircle, Globe, 
    Bell, Flag, FileText, LogOut, Camera, ChevronLeft,
    Megaphone, Tag, Mail, MessageSquare, Calendar, Eye, MapPin, 
    MessageCircle, Heart, Gift, Star, Share2
} from 'lucide-react';
import './SettingsMenu.css';

const SettingsMenu = () => {
    const { user, logout } = useAuth();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();

    // Determine default tab based on the URL path routed here (/account vs /settings)
    const initialTab = location.pathname.startsWith('/settings') ? 'settings' : 'account';
    const [activeTab, setActiveTab] = useState(initialTab);

    // Keep active tab synced if URL changes manually while component is mounted
    useEffect(() => {
        setActiveTab(location.pathname.startsWith('/settings') ? 'settings' : 'account');
    }, [location.pathname]);

    const userData = {
        name: user?.full_name || user?.name || 'User',
        username: user?.username || user?.email?.split('@')[0] || 'user',
        memberId: user?.id?.toString() || 'N/A',
        appVersion: 'Version 1.7',
        profileImage: user?.profile_image || null,
        language: 'ENG'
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

    const accountItems = [
        { id: 'personal-info', title: t('account.personal_info', 'Personal information'), icon: UserIcon },
        { id: 'measurement', title: t('account.measurement', 'Measurement Settings'), icon: Globe },
        { id: 'privacy', title: t('account.privacy', 'Privacy & Account'), icon: Shield },
        { id: 'security', title: t('account.login_security', 'Login & security'), icon: Lock },
        { id: 'billing', title: t('account.billing', 'Billing & payments'), icon: CreditCard },
        { id: 'wallet', title: t('account.wallet', 'My Wallet'), icon: WalletIcon },
        { id: 'support', title: t('account.support', 'Customer support'), icon: HelpCircle },
        { id: 'country', title: t('account.country_settings', 'Country settings'), icon: Globe },
        { id: 'notifications', title: t('profile.notifications', 'Notifications'), icon: Bell },
        { id: 'permissions', title: t('account.permissions', 'Privacy & Permissions'), icon: Shield },
        { id: 'report', title: t('account.report_content', 'Report content'), icon: Flag },
        { id: 'legal', title: t('account.legal_info', 'Legal info'), icon: FileText },
        { id: 'logout', title: t('auth.logout', 'Logout'), icon: LogOut, isLogout: true },
    ];

    const settingsItems = [
        { id: 'my-ads', title: 'My Listings', icon: Megaphone },
        { id: 'manage-offers', title: 'Manage offers', icon: Tag },
        { id: 'action-inbox', title: 'Action Inbox', icon: Mail },
        { id: 'action-center', title: 'Action Center', icon: MessageSquare, badge: 2 },
        { id: 'pick-ups', title: 'Pick Ups', icon: Calendar },
        { id: 'visibility-boosts', title: 'Visibility Boosts', icon: Eye },
        { id: 'locations', title: 'My locations', icon: MapPin },
        { id: 'memberships', title: 'Membership', icon: CreditCard },
        { id: 'resolutions', title: 'My Resolutions', icon: HelpCircle, badge: 0 },
        { id: 'feedbacks', title: t('account.feedbacks', 'Feedbacks'), icon: MessageCircle },
        { id: 'favourites', title: t('profile.favorites', 'Favourites'), icon: Heart },
        { id: 'rewards', title: 'My Rewards', icon: Gift },
        { id: 'review', title: t('account.review', 'Review'), icon: Star },
        { id: 'share', title: t('account.share', 'Share'), icon: Share2 },
    ];

    if (!user) {
        return (
            <div className="container dashboard-container auth-prompt">
                <h2>Please log in to view your details</h2>
                <button className="btn-primary" onClick={() => navigate('/login')}>Log In</button>
            </div>
        );
    }

    const itemsToRender = activeTab === 'account' ? accountItems : settingsItems;
    const activeRouteBase = activeTab === 'account' ? '/account' : '/settings';

    return (
        <div className="settings-menu-root container">
            <div className="settings-menu-container">
                
                {/* Header matching screenshot */}
                <div className="settings-menu-header">
                    <button className="back-nav-btn" onClick={() => navigate('/')}>
                        <ChevronLeft size={24} />
                        <h1>User settings</h1>
                    </button>
                </div>

                {/* Profile Block */}
                <div className="profile-block">
                    <div className="avatar-wrapper">
                        {userData.profileImage ? (
                            <img src={userData.profileImage} alt="Profile" className="profile-img" />
                        ) : (
                            <UserIcon size={52} color="#505050" className="profile-placeholder" />
                        )}
                    </div>
                    <div className="profile-text">
                        <h2 className="profile-name">{userData.name}</h2>
                        <p className="profile-username">{userData.username}</p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="settings-tabs">
                    <button 
                        className={`tab-btn ${activeTab === 'account' ? 'active' : ''}`}
                        onClick={() => navigate('/account')}
                    >
                        User account
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
                        onClick={() => navigate('/settings')}
                    >
                        User settings
                    </button>
                </div>

                {/* Menu List */}
                <div className="settings-list">
                    {itemsToRender.map((item) => {
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.id}
                                className={`list-item ${item.isLogout ? 'danger-item' : ''}`}
                                onClick={() => item.isLogout ? handleLogout() : navigate(`${activeRouteBase}/${item.id}`)}
                            >
                                <div className="list-item-content">
                                    <div className="icon-box">
                                        <Icon size={20} className={item.isLogout ? 'icon-danger' : 'icon-normal'} />
                                    </div>
                                    <span className="item-title">{item.title}</span>
                                    {item.badge > 0 && (
                                        <span className="item-badge">{item.badge}</span>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Footer fixed info */}
                {activeTab === 'account' && (
                    <div className="settings-footer">
                        <div className="footer-block">
                            <span className="footer-label">Member ID</span>
                            <span className="footer-value">{userData.memberId}</span>
                        </div>
                        <div className="footer-block">
                            <span className="footer-label">RoundBuy App</span>
                            <span className="footer-value">{userData.appVersion}</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SettingsMenu;

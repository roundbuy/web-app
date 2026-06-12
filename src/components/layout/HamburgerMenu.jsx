import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../context/TranslationContext';
import userService from '../../services/userService';
import {
    X,
    MessageSquare,
    Settings,
    ShieldAlert,
    CreditCard,
    Search,
    List,
    LayoutDashboard,
    Mail,
    Gift,
    LogOut,
    Users,
    Truck
} from 'lucide-react';
import './HamburgerMenu.css';

const HamburgerMenu = ({ isOpen, onClose }) => {
    const { user, logout } = useAuth();
    const { t } = useTranslation();
    const navigate = useNavigate();

    // Prevent body scroll when menu is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    const handleNavigation = (path) => {
        onClose();
        navigate(path);
    };

    const handleLogout = async () => {
        try {
            await logout();
            onClose();
            navigate('/login');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    if (!user) return null; // Only show menu for logged-in users according to screenshot context

    const userData = {
        name: user?.full_name || user?.name || 'Mike Round', // Using fallback names matching screenshot if empty
        username: user?.username || user?.email?.split('@')[0] || 'jonnie12',
        memberPlan: 'Green', // This would come from active subscription in a real app
        profileImage: user?.profile_image || null,
    };

    return (
        <>
            {/* Backdrop overlay */}
            <div
                className={`menu-backdrop ${isOpen ? 'open' : ''}`}
                onClick={onClose}
            />

            {/* Side Drawer */}
            <div className={`hamburger-drawer ${isOpen ? 'open' : ''}`}>

                {/* User Header Section */}
                <div className="drawer-header">
                    <button className="close-btn" onClick={onClose}>
                        <X size={24} />
                    </button>

                    <div className="user-profile-summary">
                        <div className="profile-top">
                            {userData.profileImage ? (
                                <img src={userData.profileImage} alt={userData.name} className="drawer-avatar" />
                            ) : (
                                <div className="drawer-avatar-placeholder">
                                    {userData.name.charAt(0)}
                                </div>
                            )}
                            <div className="profile-info-text">
                                <h3 className="profile-name">{userData.name}</h3>
                                <p className="profile-username">{userData.username}</p>
                                <p className="profile-plan">Current plan: {userData.memberPlan}</p>
                            </div>
                        </div>

                        <div className="online-toggle-container">
                            <span className="online-text">Appear online</span>
                            <label className="switch">
                                <input type="checkbox" defaultChecked />
                                <span className="slider round"></span>
                            </label>
                        </div>
                    </div>
                </div>

                <div className="drawer-scroll-content">
                    {/* Main Links */}
                    <div className="menu-section">
                        <button className="menu-item" onClick={() => handleNavigation('/account/personal-info')}>
                            <MessageSquare size={20} className="menu-icon" />
                            <span>User account</span>
                        </button>
                        <button className="menu-item" onClick={() => handleNavigation('/settings/my-ads')}>
                            <Settings size={20} className="menu-icon" />
                            <span>User settings</span>
                        </button>
                        <button className="menu-item" onClick={() => handleNavigation('/settings/resolutions')}>
                            <ShieldAlert size={20} className="menu-icon" />
                            <span>Resolution center</span>
                        </button>
                        <button className="menu-item" onClick={() => handleNavigation('/settings/memberships')}>
                            <CreditCard size={20} className="menu-icon" />
                            <span>Membership plan</span>
                        </button>
                    </div>

                    {/* User Icons Section */}
                    <div className="menu-section">
                        <div className="section-title">USER ICONS</div>

                        <button className="menu-item" onClick={() => handleNavigation('/search')}>
                            <Search size={20} className="menu-icon" />
                            <span>Searchpage</span>
                        </button>
                        <button className="menu-item" onClick={() => handleNavigation('/settings/my-ads')}>
                            <List size={20} className="menu-icon" />
                            <span>Action listings</span>
                        </button>
                        <button className="menu-item" onClick={() => handleNavigation('/settings/action-center')}>
                            <LayoutDashboard size={20} className="menu-icon" />
                            <span>Action center</span>
                        </button>
                        <button className="menu-item" onClick={() => handleNavigation('/settings/action-inbox')}>
                            <Mail size={20} className="menu-icon" />
                            <span>Action messages</span>
                        </button>
                        <button className="menu-item" onClick={() => handleNavigation('/social-clubs')}>
                            <Users size={20} className="menu-icon" />
                            <span>Social Clubs</span>
                        </button>
                        <button className="menu-item" onClick={() => handleNavigation('/settings/rewards')}>
                            <Gift size={20} className="menu-icon" />
                            <span>My rewards</span>
                        </button>
                        <button className="menu-item" onClick={() => handleNavigation('/postage')}>
                            <Truck size={20} className="menu-icon" />
                            <span>Postage & Shipping</span>
                        </button>
                    </div>

                    {/* Bottom Logout */}
                    <div className="menu-section last-section">
                        <button className="menu-item logout-btn" onClick={handleLogout}>
                            <LogOut size={20} className="menu-icon" />
                            <span>Log out</span>
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default HamburgerMenu;

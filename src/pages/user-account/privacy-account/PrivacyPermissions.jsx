import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Bell, Shield, Info, ArrowRight } from 'lucide-react';
import './PrivacyPermissions.css';

const PrivacyPermissions = () => {
    const navigate = useNavigate();
    const [notificationsEnabled, setNotificationsEnabled] = useState(Notification.permission === 'granted');
    const [cookiesEnabled, setCookiesEnabled] = useState(localStorage.getItem('cookie_consent') === 'true');

    const handleToggleNotifications = async () => {
        if (Notification.permission === 'default') {
            const permission = await Notification.requestPermission();
            setNotificationsEnabled(permission === 'granted');
        } else if (Notification.permission === 'denied') {
            alert('Notifications are blocked by your browser. Please enable them in your browser settings.');
        } else {
            // Already granted or denied, can't easily "toggle" via JS, 
            // usually requires browser settings. But we can track user preference.
            setNotificationsEnabled(!notificationsEnabled);
        }
    };

    const handleToggleCookies = () => {
        const newValue = !cookiesEnabled;
        setCookiesEnabled(newValue);
        localStorage.setItem('cookie_consent', newValue ? 'true' : 'false');
        // If we have a CookieContext, we would trigger it here.
    };

    return (
        <div className="privacy-permissions-root">
            <header className="pp-header">
                <button className="back-btn" onClick={() => navigate('/account')}>
                    <ChevronLeft size={24} />
                    <h1>Privacy & Permissions</h1>
                </button>
            </header>

            <div className="pp-content">
                <section className="pp-section">
                    <h2 className="section-title">Connectivity & Tracking</h2>
                    <p className="section-description">Manage how RoundBuy interacts with your device and browser.</p>

                    <div className="pp-toggle-card">
                        <div className="card-info">
                            <div className="icon-box"><Bell size={20} /></div>
                            <div className="text-box">
                                <span className="card-title">Browser Notifications</span>
                                <span className="card-sub">Alerts for new messages and offers</span>
                            </div>
                        </div>
                        <label className="switch">
                            <input 
                                type="checkbox" 
                                checked={notificationsEnabled} 
                                onChange={handleToggleNotifications}
                            />
                            <span className="slider round"></span>
                        </label>
                    </div>

                    <div className="pp-toggle-card">
                        <div className="card-info">
                            <div className="icon-box"><Shield size={20} /></div>
                            <div className="text-box">
                                <span className="card-title">Advertising Cookies</span>
                                <span className="card-sub">Allow us to show relevant neighborhood ads</span>
                            </div>
                        </div>
                        <label className="switch">
                            <input 
                                type="checkbox" 
                                checked={cookiesEnabled} 
                                onChange={handleToggleCookies}
                            />
                            <span className="slider round"></span>
                        </label>
                    </div>
                </section>

                <section className="pp-section">
                    <h2 className="section-title">Personal Data Rights</h2>
                    <p className="section-description">Exercise your rights to access or delete your personal information.</p>
                    
                    <button className="pp-link-card" onClick={() => navigate('/account/request-data')}>
                        <div className="link-info">
                            <span className="link-title">Request My Personal Data</span>
                            <span className="link-sub">Receive a CSV file of all data we store</span>
                        </div>
                        <ArrowRight size={20} color="#94a3b8" />
                    </button>

                    <button className="pp-link-card danger">
                        <div className="link-info">
                            <span className="link-title">Delete My Account</span>
                            <span className="link-sub">Permanently remove your profile and ads</span>
                        </div>
                        <ArrowRight size={20} color="#fca5a5" />
                    </button>
                </section>

                <div className="pp-info-box">
                    <Info size={18} />
                    <p>RoundBuy values your privacy. We never sell your personal data to third parties.</p>
                </div>
            </div>
        </div>
    );
};

export default PrivacyPermissions;

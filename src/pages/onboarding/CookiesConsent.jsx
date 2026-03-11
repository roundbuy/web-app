import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import logo from '../../assets/logo-main.png';
import './CookiesConsent.css';

const CookiesConsent = () => {
    const navigate = useNavigate();

    const handleAcceptAll = () => {
        // Save cookie preferences and proceed
        console.log('Cookies accepted');
        navigate('/welcome');
    };

    const handleRejectAll = () => {
        // Save cookie preferences (rejected) and proceed
        console.log('Cookies rejected');
        navigate('/welcome', { state: { from: 'cookies' } });
    };

    return (
        <div className="cookies-consent-container">
            <header className="cookies-header">
                <img src={logo} alt="RoundBuy Logo" className="cookies-logo" />
                <div className="patent-info">
                    <span className="patent-text">Patent Pending</span>
                    <span className="info-link">
                        for more information <Link to="/patent-pending" className="click-here">click here</Link>
                    </span>
                </div>
            </header>

            <main className="cookies-content">
                <h1 className="cookies-title">Cookies</h1>
                <p className="cookies-description">
                    We use cookies to improve user experience. Choose what cookies you allow us to use. You can read more about our{' '}
                    <Link to="/legal/privacy-policy" className="link-text">Privacy Policy</Link>
                    {' '}and{' '}
                    <Link to="/legal/cookie-policy" className="link-text">Cookie Policy</Link>.
                </p>
            </main>

            <footer className="cookies-footer">
                <Button variant="primary" onClick={handleAcceptAll} className="cookie-btn">
                    Accept All
                </Button>

                <Button variant="primary" onClick={handleRejectAll} className="cookie-btn">
                    Reject All
                </Button>

                <Button variant="secondary" onClick={() => navigate('/cookies/settings')} className="cookie-btn settings-btn">
                    Cookies Settings
                </Button>

                <p className="footer-description">
                    Read more about our{' '}
                    <Link to="/legal/privacy-policy" className="link-text">Privacy Policy</Link>
                    {' '}and{' '}
                    <Link to="/legal/cookie-policy" className="link-text">Cookie Policy</Link>.
                </p>
            </footer>
        </div>
    );
};

export default CookiesConsent;

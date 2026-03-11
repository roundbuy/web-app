import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import logo from '../../assets/logo-main.png';
import './CookieSettings.css';

const CookieSettings = () => {
    const navigate = useNavigate();
    const [preferences, setPreferences] = useState({
        necessary: true,
        functional: false,
        performance: false,
        advertising: false
    });

    const handleToggle = (key) => {
        if (key === 'necessary') return; // Always true
        setPreferences(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    const handleSaveChoices = () => {
        console.log('Cookie preferences saved:', preferences);
        navigate(-1); // Go back
    };

    const CookieOption = ({ title, description, value, onToggle, disabled }) => (
        <div className="cookie-section">
            <div className="cookie-header-row">
                <span className="cookie-subtitle">{title}</span>
                <div className="cookie-toggle-wrapper">
                    <label className="switch">
                        <input
                            type="checkbox"
                            checked={value}
                            onChange={onToggle}
                            disabled={disabled}
                        />
                        <span className={`slider round ${disabled ? 'disabled' : ''}`}></span>
                    </label>
                    <span className="arrow-icon">›</span>
                </div>
            </div>
            <div className="divider"></div>
            <p className="cookie-desc-text">{description}</p>
        </div>
    );

    return (
        <div className="cookie-settings-container">
            <header className="cookies-header">
                <img src={logo} alt="RoundBuy Logo" className="cookies-logo" />
                <div className="patent-info">
                    <span className="patent-text">Patent Pending</span>
                    <span className="info-link">
                        for more information <Link to="/patent-pending" className="click-here">click here</Link>
                    </span>
                </div>
            </header>

            <main className="settings-content">
                <h1 className="settings-title">Cookies settings</h1>
                <p className="settings-intro">
                    We would like your permission to use your data for the following purposes:
                </p>

                <div className="cookie-options-list">
                    <CookieOption
                        title="Necessary"
                        description="These cookies are required for good functionality of our service and can't be switched off in our system."
                        value={preferences.necessary}
                        onToggle={() => handleToggle('necessary')}
                        disabled={true}
                    />

                    <CookieOption
                        title="Performance"
                        description="We use these cookies to provide statistical information about our website - they are used for performance measurement and improvement."
                        value={preferences.performance}
                        onToggle={() => handleToggle('performance')}
                    />

                    <CookieOption
                        title="Functional"
                        description="We use these cookies to enhance functionality and allow for personalisation, such as live chats, videos and the use of social media."
                        value={preferences.functional}
                        onToggle={() => handleToggle('functional')}
                    />

                    <CookieOption
                        title="Advertising"
                        description="These cookies are set through our site by our advertising partners."
                        value={preferences.advertising}
                        onToggle={() => handleToggle('advertising')}
                    />
                </div>

                <div className="partners-link-wrapper">
                    <button className="view-partners-btn">View All Partners</button>
                </div>
            </main>

            <footer className="settings-footer">
                <Button variant="primary" onClick={handleSaveChoices} className="save-btn">
                    Save my Choices
                </Button>
            </footer>
        </div>
    );
};

export default CookieSettings;

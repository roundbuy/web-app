import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import OnboardingModal from '../../components/onboarding/OnboardingModal';
import Button from '../../components/common/Button';
import logo from '../../assets/logo-main.png';
import './Welcome.css';

const Welcome = () => {
    const navigate = useNavigate();
    const [showOnboarding, setShowOnboarding] = useState(false);

    const handleSignIn = () => {
        navigate('/login');
    };

    const handleRegister = () => {
        navigate('/register');
    };

    const handleTestDemo = () => {
        // Navigate to demo or home for now
        navigate('/');
    };

    const onboardingSlides = [
        {
            title: 'Onboard 1',
            heading: 'Location Benefits',
            description: 'Location: Lorem ipsum dolores est. Lorem ipsum dolores est. Default location is your... Product location...',
            list: ['Value Propostion 1', 'Value Propostion 2', 'Value Propostion 3']
        },
        {
            title: 'Onboard 2',
            heading: 'Listing Features',
            description: 'Listing: Lorem ipsum dolores est. Lorem ipsum dolores est.',
            list: ['Value Propostion 1', 'Value Propostion 2', 'Value Propostion 3']
        },
        {
            title: 'Onboard 3',
            heading: 'Mission Statement',
            description: 'Our Mission statement: lorum ipsum dolores est, lorum ipsum dolores est.',
            buttonText: 'Sign Up now!'
        }
    ];

    return (
        <div className="welcome-container">
            {/* Header */}
            <header className="welcome-header">
                <img src={logo} alt="RoundBuy Logo" className="welcome-logo" />
                <div className="patent-info">
                    <span className="patent-text">Patent Pending</span>
                    <span className="info-link">
                        for more information <Link to="/patent-pending" className="click-here">click here</Link>
                    </span>
                </div>

                <div className="find-out-container">
                    <p className="find-out-title">Why should you use our App?</p>
                    <p className="find-out-subtitle">Find out what we offer!</p>
                    <button
                        className="find-out-button"
                        onClick={() => setShowOnboarding(true)}
                    >
                        Find out!
                    </button>
                </div>
            </header>

            {/* Content */}
            <main className="welcome-main">
                <h1 className="welcome-tagline">Sell and Buy around you</h1>
                <p className="welcome-subtitle">Buy and Sell products and services just around you!</p>

                <button
                    className="demo-button"
                    onClick={handleTestDemo}
                >
                    Test RoundBuy Demo
                </button>
            </main>

            {/* Footer */}
            <footer className="welcome-footer">
                <div className="button-row">
                    <Button
                        variant="secondary"
                        onClick={handleSignIn}
                        className="welcome-action-btn sign-in-btn"
                    >
                        Sign in
                    </Button>
                    <Button
                        variant="primary"
                        onClick={handleRegister}
                        className="welcome-action-btn register-btn"
                    >
                        Register
                    </Button>
                </div>
                <p className="copyright">© 2020-2026 RoundBuy Inc ®</p>
            </footer>

            <OnboardingModal
                visible={showOnboarding}
                onClose={() => setShowOnboarding(false)}
                slides={onboardingSlides}
                onFinish={() => {
                    setShowOnboarding(false);
                    navigate('/register');
                }}
            />
        </div>
    );
};

export default Welcome;

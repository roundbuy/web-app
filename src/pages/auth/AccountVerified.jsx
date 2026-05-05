import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import Button from '../../components/common/Button';
import './AccountVerified.css';

const AccountVerified = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { email = '' } = location.state || {};

    const handleProceed = () => {
        // According to mobile flow, navigate to welcome or memberships
        navigate('/memberships', { state: { email, showOnboarding: true } });
    };

    return (
        <div className="verified-container">
            <header className="verified-header">
                <div className="logo-placeholder">RoundBuy</div>
                <div className="header-info">
                   <p className="patents-text">Patents Pending</p>
                   <p className="patents-link">Read more about <span className="underline">patents</span></p>
                </div>
            </header>

            <div className="verified-content">
                <div className="success-icon-container">
                    <CheckCircle2 size={100} color="#34c759" />
                </div>
                <h1 className="verified-title">Account verified</h1>
                <p className="verified-subtitle">
                    Congrats, now you're a verified member of RoundBuy
                </p>
            </div>

            <footer className="verified-footer">
                <Button 
                    variant="secondary" 
                    className="btn-full" 
                    onClick={handleProceed}
                    style={{ borderRadius: '24px', backgroundColor: '#f1f1f1', color: '#1a1a1a', fontWeight: '500' }}
                >
                    Done
                </Button>
                <div className="copyright-info">
                    <p>© 2020-2026 RoundBuy Inc ®</p>
                </div>
            </footer>
        </div>
    );
};

export default AccountVerified;

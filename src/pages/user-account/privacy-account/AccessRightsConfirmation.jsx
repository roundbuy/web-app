import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, Mail, MapPin, ChevronRight } from 'lucide-react';
import './AccessRightsConfirmation.css';

const AccessRightsConfirmation = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { requestId, email } = location.state || { requestId: 'N/A', email: 'your email' };

    return (
        <div className="arc-root">
            <div className="arc-content">
                <div className="success-icon-wrapper">
                    <CheckCircle size={80} color="#16a34a" />
                </div>

                <h1 className="arc-title">Request Received</h1>
                <p className="arc-subtitle">We are processing your data request.</p>

                <div className="arc-info-summary">
                    <div className="summary-item">
                        <Mail size={18} />
                        <div className="item-text">
                            <strong>Sent to email:</strong>
                            <span>{email}</span>
                        </div>
                    </div>
                    <div className="summary-item">
                        <MapPin size={18} />
                        <div className="item-text">
                            <strong>Reference ID:</strong>
                            <span>{requestId}</span>
                        </div>
                    </div>
                </div>

                <div className="arc-next-steps">
                    <h3>What happens next?</h3>
                    <ul>
                        <li>Our system will aggregate all your profile, activity, and transaction data.</li>
                        <li>The data will be converted into a machine-readable CSV format.</li>
                        <li>You will receive an email with the download link/attachment within 1-3 business days.</li>
                    </ul>
                </div>

                <button className="arc-done-btn" onClick={() => navigate('/account')}>
                    Back to Account Overview
                    <ChevronRight size={18} />
                </button>
            </div>
        </div>
    );
};

export default AccessRightsConfirmation;

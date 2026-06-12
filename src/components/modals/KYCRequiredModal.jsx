import React from 'react';
import { ShieldCheck, X, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './KYCRequiredModal.css';

/**
 * KYCRequiredModal
 * Shown automatically when user.kyc_required === true AND user.kyc_completed === false
 * AND the snooze period (kyc_remind_after) has passed.
 */
const KYCRequiredModal = ({ user, onDismiss }) => {
    const navigate = useNavigate();

    if (!user) return null;

    const { kyc_required, kyc_completed, kyc_remind_after, cumulative_earnings } = user;

    // Don't show if not required or already completed
    if (!kyc_required || kyc_completed) return null;

    // Don't show if snoozed
    if (kyc_remind_after && new Date(kyc_remind_after) > new Date()) return null;

    const handleVerifyNow = () => {
        onDismiss?.();
        navigate('/account/kyc');
    };

    const handleRemindLater = async () => {
        try {
            await api.post('/mobile-app/user/kyc-remind-later');
        } catch (e) {
            // Snooze locally anyway
        }
        onDismiss?.();
    };

    const earnings = parseFloat(cumulative_earnings || 0);

    return (
        <div className="kyc-modal-overlay">
            <div className="kyc-modal-card">
                <button className="kyc-modal-close" onClick={handleRemindLater} aria-label="Close">
                    <X size={18} />
                </button>

                <div className="kyc-modal-icon">
                    <ShieldCheck size={40} strokeWidth={1.5} />
                </div>

                <h2 className="kyc-modal-title">Identity Verification Required</h2>

                <p className="kyc-modal-body">
                    Congratulations! You've reached{' '}
                    <strong>£{earnings.toFixed(0)} in sales</strong> on RoundBuy.
                    To continue selling and receive payments, you need to verify your identity.
                </p>

                <div className="kyc-modal-progress">
                    <div className="kyc-progress-bar">
                        <div
                            className="kyc-progress-fill"
                            style={{ width: `${Math.min((earnings / 1000) * 100, 100)}%` }}
                        />
                    </div>
                    <div className="kyc-progress-label">
                        <span>£0</span>
                        <span>£1,000 threshold reached ✓</span>
                    </div>
                </div>

                <div className="kyc-modal-actions">
                    <button className="kyc-btn-primary" onClick={handleVerifyNow}>
                        <ShieldCheck size={18} />
                        Verify My Identity
                    </button>
                    <button className="kyc-btn-secondary" onClick={handleRemindLater}>
                        <Clock size={16} />
                        Remind Me in 24 Hours
                    </button>
                </div>

                <p className="kyc-modal-note">
                    Your verification is secure and takes approximately 5 minutes.
                </p>
            </div>
        </div>
    );
};

export default KYCRequiredModal;

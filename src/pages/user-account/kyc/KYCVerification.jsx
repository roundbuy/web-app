import React, { useState, useEffect } from 'react';
import { Shield, Upload, CheckCircle, AlertCircle, Clock, Smartphone, Landmark, CreditCard, ChevronRight } from 'lucide-react';
import kycService from '../../../services/kycService';
import IdentityVerificationFlow from './IdentityVerificationFlow';
import BankVerificationFlow from './BankVerificationFlow';
import './KYCVerification.css';

const KYCVerification = () => {
    const [view, setView] = useState('overview'); // 'overview', 'identity', 'bank'
    const [status, setStatus] = useState({
        identity: 'not_started',
        phone: 'verified',
        bank: 'not_started',
        stripe: 'pending'
    });
    const [loading, setLoading] = useState(false); // Set to false for demo

    // Demo status for visual feedback
    const renderStatusBadge = (itemStatus) => {
        switch (itemStatus) {
            case 'verified': return <span className="v-badge verified"><CheckCircle size={12} /> Verified</span>;
            case 'pending': return <span className="v-badge pending"><Clock size={12} /> Pending</span>;
            case 'rejected': return <span className="v-badge rejected"><AlertCircle size={12} /> Rejected</span>;
            default: return <span className="v-badge not-started">Not Started</span>;
        }
    };

    if (view === 'identity') return <IdentityVerificationFlow onBack={() => setView('overview')} />;
    if (view === 'bank') return <BankVerificationFlow onBack={() => setView('overview')} />;

    return (
        <div className="kyc-module">
            <div className="kyc-summary-card">
                <Shield size={32} color="#fff" />
                <div className="summary-text">
                    <h3>Account Verification Status</h3>
                    <p>Complete all verifications to increase your limits and build trust with buyers.</p>
                </div>
            </div>

            <div className="verification-options-list">
                {/* Identity Verification */}
                <div className="v-option-card">
                    <div className="v-option-header">
                        <div className="v-icon-title">
                            <div className="v-icon blue"><Shield size={20} /></div>
                            <div className="v-title-wrap">
                                <h4>Identity Verification</h4>
                                <p>Upload ID Card, Passport or Driving License</p>
                            </div>
                        </div>
                        {renderStatusBadge(status.identity)}
                    </div>
                    <button className="v-action-btn" onClick={() => setView('identity')}>Verify Now <ChevronRight size={16} /></button>
                </div>

                {/* Phone Verification */}
                <div className="v-option-card">
                    <div className="v-option-header">
                        <div className="v-icon-title">
                            <div className="v-icon green"><Smartphone size={20} /></div>
                            <div className="v-title-wrap">
                                <h4>Phone Verification</h4>
                                <p>Secure your account with SMS verification</p>
                            </div>
                        </div>
                        {renderStatusBadge(status.phone)}
                    </div>
                    <button className="v-action-btn secondary" disabled>Verified</button>
                </div>

                {/* Bank Account Verification */}
                <div className="v-option-card">
                    <div className="v-option-header">
                        <div className="v-icon-title">
                            <div className="v-icon orange"><Landmark size={20} /></div>
                            <div className="v-title-wrap">
                                <h4>Bank Account</h4>
                                <p>Link your bank account for direct payouts</p>
                            </div>
                        </div>
                        {renderStatusBadge(status.bank)}
                    </div>
                    <button className="v-action-btn" onClick={() => setView('bank')}>Link Account <ChevronRight size={16} /></button>
                </div>

                {/* Stripe/Payment Verification */}
                <div className="v-option-card">
                    <div className="v-option-header">
                        <div className="v-icon-title">
                            <div className="v-icon purple"><CreditCard size={20} /></div>
                            <div className="v-title-wrap">
                                <h4>Stripe Verification</h4>
                                <p>Connect your Stripe account for secure payments</p>
                            </div>
                        </div>
                        {renderStatusBadge(status.stripe)}
                    </div>
                    <button className="v-action-btn secondary" disabled>Processing...</button>
                </div>
            </div>

            <div className="kyc-footer-note">
                <AlertCircle size={16} />
                <p>Your data is processed securely according to our Privacy Policy and GDPR regulations.</p>
            </div>
        </div>
    );
};

export default KYCVerification;

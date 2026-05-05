import React, { useState } from 'react';
import { Landmark, ChevronLeft, CreditCard, Lock, CheckCircle } from 'lucide-react';

const BankVerificationFlow = ({ onBack }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        accountHolder: '',
        sortCode: '',
        accountNumber: ''
    });

    const handleNext = (e) => {
        e.preventDefault();
        setStep(2);
    };

    return (
        <div className="kyc-inner-flow">
            <header className="flow-header">
                <button className="back-link" onClick={onBack}>
                    <ChevronLeft size={18} /> Back to Overview
                </button>
                <h2>Bank Account Verification</h2>
            </header>

            {step === 1 && (
                <div className="flow-step">
                    <div className="step-intro">
                        <h3>Payout Settings</h3>
                        <p>Link your UK bank account to receive payments from your sales.</p>
                    </div>

                    <form className="bank-form" onSubmit={handleNext}>
                        <div className="v-input-group">
                            <label>Account Holder Name</label>
                            <input 
                                type="text" 
                                placeholder="Full name as on bank account"
                                value={formData.accountHolder}
                                onChange={(e) => setFormData({...formData, accountHolder: e.target.value})}
                                required
                            />
                        </div>

                        <div className="input-row">
                            <div className="v-input-group">
                                <label>Sort Code</label>
                                <input 
                                    type="text" 
                                    placeholder="00-00-00"
                                    value={formData.sortCode}
                                    onChange={(e) => setFormData({...formData, sortCode: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="v-input-group">
                                <label>Account Number</label>
                                <input 
                                    type="text" 
                                    placeholder="8 digits"
                                    value={formData.accountNumber}
                                    onChange={(e) => setFormData({...formData, accountNumber: e.target.value})}
                                    required
                                />
                            </div>
                        </div>

                        <div className="security-notice">
                            <Lock size={16} />
                            <span>Your bank details are encrypted and securely stored.</span>
                        </div>

                        <button type="submit" className="btn-primary flow-next">Save & Verify</button>
                    </form>
                </div>
            )}

            {step === 2 && (
                <div className="flow-step success-view">
                    <div className="success-icon-wrap">
                        <CheckCircle size={48} color="#10b981" />
                    </div>
                    <h3>Bank Details Saved</h3>
                    <p>We've successfully linked your account. You can now receive payouts automatically.</p>
                    <button className="btn-primary" onClick={onBack}>Return to Dashboard</button>
                </div>
            )}
        </div>
    );
};

export default BankVerificationFlow;

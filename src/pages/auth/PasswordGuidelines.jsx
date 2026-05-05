import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Shield, ArrowLeft, CheckCircle2, Circle } from 'lucide-react';
import Button from '../../components/common/Button';
import './PasswordGuidelines.css';

const PasswordGuidelines = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { password = '' } = location.state || {};

    const checks = [
        { label: 'At least 8 characters long', passed: password.length >= 8 },
        { label: 'Contains uppercase letter (A-Z)', passed: /[A-Z]/.test(password) },
        { label: 'Contains lowercase letter (a-z)', passed: /[a-z]/.test(password) },
        { label: 'Contains a number (0-9)', passed: /[0-9]/.test(password) },
        { label: 'Contains special character (!@#$%^&*)', passed: /[!@#$%^&*(),.?":{}|<>]/.test(password) }
    ];

    const allPassed = checks.every(c => c.passed);

    return (
        <div className="guidelines-container">
            <header className="guidelines-header">
                <button onClick={() => navigate(-1)} className="back-btn">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="header-title">Password Guidelines</h1>
            </header>

            <div className="guidelines-content">
                <div className="icon-container">
                    <div className="shield-icon">
                        <Shield size={40} color="#001C64" />
                    </div>
                </div>

                <h2 className="content-title">Create a strong password</h2>
                <p className="content-subtitle">Your password must meet the following requirements:</p>

                <div className="checklist-container">
                    {checks.map((check, index) => (
                        <div key={index} className={`check-item ${check.passed ? 'passed' : ''}`}>
                            {check.passed ? (
                                <CheckCircle2 size={24} className="check-icon" />
                            ) : (
                                <Circle size={24} className="uncheck-icon" />
                            )}
                            <span className="check-text">{check.label}</span>
                        </div>
                    ))}
                </div>

                <div className="tips-box">
                    <h3 className="tips-title">Password Tips:</h3>
                    <ul className="tips-list">
                        <li>• Use a unique password for each account</li>
                        <li>• Avoid common words or phrases</li>
                        <li>• Consider using a password manager</li>
                    </ul>
                </div>
            </div>

            <footer className="guidelines-footer">
                <Button 
                    variant="primary" 
                    className="btn-full" 
                    onClick={() => navigate(-1)}
                    disabled={!allPassed}
                    style={{ borderRadius: '24px' }}
                >
                    Continue
                </Button>
            </footer>
        </div>
    );
};

export default PasswordGuidelines;

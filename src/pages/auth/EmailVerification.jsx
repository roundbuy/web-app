import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';
import { Loader2, ArrowLeft } from 'lucide-react';
import authService from '../../services/authService';
import './EmailVerification.css';

const EmailVerification = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { verifyEmail, setAuthData } = useAuth();
    const { email = '' } = location.state || {};

    const [code, setCode] = useState(['', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [error, setError] = useState('');

    const handleInput = (index, value) => {
        if (value.length > 1) value = value.slice(-1);
        if (!/^\d*$/.test(value)) return;

        const newCode = [...code];
        newCode[index] = value;
        setCode(newCode);

        // Auto-focus next input
        if (value && index < 3) {
            document.getElementById(`code-input-${index + 1}`).focus();
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !code[index] && index > 0) {
            document.getElementById(`code-input-${index - 1}`).focus();
        }
    };

    const handleVerify = async () => {
        const verificationCode = code.join('');
        if (verificationCode.length !== 4) return;

        setLoading(true);
        setError('');
        try {
            const result = await verifyEmail(email, verificationCode);
            if (result.success) {
                // Auto-login with returned tokens/user
                setAuthData(result.data);
                navigate('/account-verified', { state: { email } });
            } else {
                setError(result.message || 'Verification failed. Please check your code.');
                setCode(['', '', '', '']);
                document.getElementById('code-input-0').focus();
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setResending(true);
        setError('');
        try {
            const result = await authService.resendVerification(email);
            if (result.success) {
                alert('A new verification code has been sent to your email.');
                setCode(['', '', '', '']);
            } else {
                setError(result.message || 'Failed to resend code.');
            }
        } catch (err) {
            setError('Failed to resend code.');
        } finally {
            setResending(false);
        }
    };

    const isComplete = code.every(digit => digit !== '');

    return (
        <div className="verification-container">
            <header className="verification-header">
                <button onClick={() => navigate(-1)} className="back-btn">
                    <ArrowLeft size={24} />
                </button>
            </header>

            <div className="verification-content">
                <h1 className="verification-title">Enter Verification Code</h1>
                <p className="verification-subtitle">We have sent a code to this:</p>
                <p className="verification-email">{email || 'your email'}</p>

                <div className="code-inputs">
                    {code.map((digit, index) => (
                        <input
                            key={index}
                            id={`code-input-${index}`}
                            type="text"
                            inputMode="numeric"
                            value={digit}
                            onChange={(e) => handleInput(index, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(index, e)}
                            className="code-input"
                            maxLength={1}
                        />
                    ))}
                </div>

                {error && <p className="error-message">{error}</p>}

                <div className="resend-box">
                    <span className="resend-text">Didn't receive code? </span>
                    <button 
                        onClick={handleResend} 
                        className="resend-link" 
                        disabled={resending}
                    >
                        {resending ? 'Sending...' : 'Resend code'}
                    </button>
                </div>
            </div>

            <footer className="verification-footer">
                <Button 
                    variant="primary" 
                    className="btn-full" 
                    onClick={handleVerify}
                    disabled={!isComplete || loading}
                    isLoading={loading}
                    style={{ borderRadius: '24px' }}
                >
                    Verify now
                </Button>
            </footer>
        </div>
    );
};

export default EmailVerification;

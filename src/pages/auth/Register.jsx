import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { Eye, EyeOff, Check, X } from 'lucide-react';
import LaunchOnboarding from '../onboarding/LaunchOnboarding';
import './Register.css';

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [showOnboarding, setShowOnboarding] = useState(!localStorage.getItem('onboarding_seen'));

    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        password: '',
        referral_code: ''
    });

    useEffect(() => {
        const handleOnboardingComplete = () => {
            setShowOnboarding(false);
        };
        window.addEventListener('onboarding_complete', handleOnboardingComplete);
        return () => window.removeEventListener('onboarding_complete', handleOnboardingComplete);
    }, []);

    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [referrerName, setReferrerName] = useState('');

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));

        // Clear errors on change
        if (errors[id]) {
            setErrors(prev => ({ ...prev, [id]: '' }));
        }

        // Real-time validation if needed
        if (id === 'referral_code' && value.length >= 6) {
            // mimic validation or leave for api
            // In real app, debounced API call to validateReferral(value)
        }
    };

    const validateFullName = (name) => {
        if (name.trim().length < 2) return 'Name must be at least 2 characters';
        if (!/^[a-zA-Z\s]+$/.test(name)) return 'Name should only contain letters';
        return '';
    };

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email) ? '' : 'Please enter a valid email address';
    };

    const getPasswordStrength = () => {
        if (!formData.password) return { strength: '', checks: [] };

        const checks = [
            { label: 'At least 8 characters', passed: formData.password.length >= 8 },
            {
                label: 'Cannot contain your name or email',
                passed: !formData.password.toLowerCase().includes(formData.full_name.split(' ')[0].toLowerCase() || 'xyz') &&
                    !formData.password.toLowerCase().includes(formData.email.split('@')[0].toLowerCase() || 'xyz')
            },
            { label: 'Contains a number or symbol', passed: /[\d!@#$%^&*(),.?":{}|<>]/.test(formData.password) }
        ];

        const passedCount = checks.filter(c => c.passed).length;
        const strength = passedCount === 3 ? 'strong' : passedCount >= 2 ? 'medium' : 'weak';

        return { strength, checks };
    };

    const passwordInfo = getPasswordStrength();

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Basic validation
        const nameError = validateFullName(formData.full_name);
        const emailError = validateEmail(formData.email);

        if (nameError || emailError) {
            setErrors({ full_name: nameError, email: emailError });
            return;
        }

        if (!formData.password) {
            setErrors(prev => ({ ...prev, password: 'Password is required' }));
            return;
        }

        if (passwordInfo.strength === 'weak') {
            alert('Please create a stronger password');
            return;
        }

        setLoading(true);
        try {
            const result = await register({
                full_name: formData.full_name,
                email: formData.email,
                password: formData.password,
                referral_code: formData.referral_code,
                language: 'en'
            });

            if (result.success) {
                // Navigate to EmailVerification as per mobile flow
                navigate('/verify-email', { state: { email: formData.email } });
            } else {
                alert(result.message || 'Registration failed');
            }
        } catch (err) {
            console.error(err);
            alert('An error occurred');
        } finally {
            setLoading(false);
        }
    };

    if (showOnboarding) {
        return <LaunchOnboarding />;
    }

    return (
        <div className="register-container">
            <header className="register-header">
                <button onClick={() => navigate(-1)} className="back-btn">‹</button>
            </header>

            <h1 className="register-title">Create Account</h1>
            <p className="register-subtitle">Create a profile, buy & sell safely</p>

            <form onSubmit={handleSubmit} className="register-form">
                <Input
                    id="full_name"
                    label="Your full name"
                    placeholder="Example: John Round"
                    value={formData.full_name}
                    onChange={handleChange}
                    error={errors.full_name}
                />

                <Input
                    id="email"
                    label="Enter your email"
                    placeholder="example@gmail.com"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    error={errors.email}
                />

                <Input
                    id="referral_code"
                    label="Referral Code (Optional)"
                    placeholder="Enter code"
                    value={formData.referral_code}
                    onChange={handleChange}
                    error={errors.referral_code}
                />

                <div>
                    <Input
                        id="password"
                        label="Password"
                        placeholder="••••••••"
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={handleChange}
                        error={errors.password}
                        suffix={
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="input-suffix-btn"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        }
                    />

                    {formData.password && (
                        <div className="password-strength-container">
                            <div className="strength-header">
                                <span className="strength-label">
                                    {passwordInfo.strength === 'weak' ? <X size={12} /> : <Check size={12} />}
                                    Password strength:
                                    <span className={`strength-value text-${passwordInfo.strength}`}>
                                        {' ' + passwordInfo.strength.charAt(0).toUpperCase() + passwordInfo.strength.slice(1)}
                                    </span>
                                </span>
                            </div>
                            {passwordInfo.checks.map((check, index) => (
                                <span key={index} className={`check-item ${check.passed ? 'check-passed' : ''}`}>
                                    {check.passed ? '✓' : '✗'} {check.label}
                                </span>
                            ))}
                        </div>
                    )}

                    <div className="password-help">
                        <button 
                            type="button" 
                            className="password-guideline-link"
                            onClick={() => navigate('/password-guidelines', { state: { password: formData.password } })}
                        >
                            Password guideline
                        </button>
                        <span className="check-mark">✓</span>
                    </div>
                </div>

                <Button
                    type="submit"
                    variant="primary"
                    isLoading={loading}
                    className="btn-full"
                    style={{ borderRadius: '24px', marginTop: '12px' }}
                >
                    Sign up
                </Button>
            </form>

            <div className="login-link-container">
                <span className="login-text">Have an account?</span>
                <button onClick={() => navigate('/login')} className="login-link">Login</button>
            </div>

            <div className="divider">
                <div className="divider-line"></div>
                <span className="divider-text">Or</span>
                <div className="divider-line"></div>
            </div>

            <div className="social-buttons">
                <button className="social-button">
                    <div className="social-content">
                        <span className="social-text">Sign up with google</span>
                    </div>
                </button>
                <button className="social-button">
                    <div className="social-content">
                        <span className="social-text">Sign up with apple</span>
                    </div>
                </button>
                <button className="social-button">
                    <div className="social-content">
                        <span className="social-text">Sign up with instagram</span>
                    </div>
                </button>
            </div>

            <p className="terms-text">
                By continuing, you agree to our Terms of service and Privacy Policy.
            </p>

            <p className="copyright">© 2020-2026 RoundBuy Inc ®</p>
        </div>
    );
};

export default Register;

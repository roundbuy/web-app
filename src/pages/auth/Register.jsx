import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { Eye, EyeOff, Check, X } from 'lucide-react';
import LaunchOnboarding from '../onboarding/LaunchOnboarding';
import { GoogleLogin } from '@react-oauth/google';
import AppleLogin from 'react-apple-signin-auth';
import '../../components/common/SocialButtons.css';
import './Register.css';

const Register = () => {
    const navigate = useNavigate();
    const { register, googleLogin, appleLogin } = useAuth();
    const [showOnboarding, setShowOnboarding] = useState(!localStorage.getItem('onboarding_seen'));
    const [socialError, setSocialError] = useState('');

    // Dev Simulator state
    const [showDevSim, setShowDevSim] = useState(false);
    const [devSimProvider, setDevSimProvider] = useState(''); // 'google' or 'apple'
    const [devSimEmail, setDevSimEmail] = useState('');
    const [devSimName, setDevSimName] = useState('');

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

            {socialError && (
                <div style={{ color: '#ef4444', fontSize: '0.85rem', textAlign: 'center', marginBottom: '0.5rem' }}>
                    {socialError}
                </div>
            )}

            <div className="social-buttons social-auth-container">
                {window.location.hostname === 'localhost' ? (
                    <button
                        type="button"
                        className="auth-btn btn-google"
                        style={{ borderRadius: '24px' }}
                        onClick={() => {
                            setDevSimProvider('google');
                            setDevSimEmail('test-google@example.com');
                            setDevSimName('Google Mock User');
                            setShowDevSim(true);
                        }}
                    >
                        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" width="20" alt="Google" />
                        Sign up with Google
                    </button>
                ) : (
                    <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
                        <GoogleLogin
                            onSuccess={async (credentialResponse) => {
                                setSocialError('');
                                const result = await googleLogin(credentialResponse.credential);
                                if (result.success) navigate('/search');
                                else setSocialError(result.message || 'Google sign up failed');
                            }}
                            onError={() => setSocialError('Google sign up failed. Please try again.')}
                            useOneTap
                            shape="circle"
                            theme="filled_blue"
                            text="signup_with"
                            width="368px"
                        />
                    </div>
                )}

                <AppleLogin
                    authOptions={{
                        clientId: import.meta.env.VITE_APPLE_CLIENT_ID || 'com.buyaround.roundbuy.web',
                        redirectURI: import.meta.env.VITE_APPLE_REDIRECT_URI || window.location.origin,
                        scope: "name email",
                        responseMode: "fragment",
                        usePopup: true
                    }}
                    callback={async (response) => {
                        if (response.error) { setSocialError(response.error); return; }
                        setSocialError('');
                        const result = await appleLogin(response.authorization.id_token, response.user);
                        if (result.success) navigate('/search');
                        else setSocialError(result.message || 'Apple sign up failed');
                    }}
                    render={(props) => (
                        <button
                            type="button"
                            className="auth-btn btn-apple"
                            style={{ borderRadius: '24px' }}
                            onClick={(e) => {
                                if (window.location.hostname === 'localhost') {
                                    e.preventDefault();
                                    setDevSimProvider('apple');
                                    setDevSimEmail('test-apple@example.com');
                                    setDevSimName('Apple Mock User');
                                    setShowDevSim(true);
                                } else {
                                    props.onClick(e);
                                }
                            }}
                        >
                            <svg width="18" height="18" viewBox="0 0 256 315" fill="white">
                                <path d="M213.803 167.03c.442 47.847 41.733 63.742 42.189 63.955-.356 1.115-6.551 22.404-21.724 44.545-13.108 19.12-26.702 38.163-48.15 38.558-21.057.394-27.842-12.443-51.902-12.443-24.062 0-31.626 12.049-51.522 12.84-20.672.79-36.216-20.704-49.444-39.739-27.042-38.943-47.625-110.057-19.822-158.261 13.8-23.95 38.455-39.117 65.234-39.511 20.306-.394 39.467 13.633 51.902 13.633 12.433 0 35.632-17.18 60.103-14.706 10.245.424 39.014 4.12 57.51 31.144-1.488.922-34.341 19.988-34.306 60.03zM176.438 40.13c11.05-13.385 18.497-32.003 16.467-50.564-15.938.643-35.253 10.638-46.685 23.978-10.25 11.83-19.227 30.731-16.84 48.91 17.78 1.378 35.986-8.917 47.058-22.324z" />
                            </svg>
                            Sign up with Apple
                        </button>
                    )}
                />
            </div>

            <p className="terms-text">
                By continuing, you agree to our Terms of service and Privacy Policy.
            </p>

            <p className="copyright">© 2020-2026 RoundBuy Inc ®</p>

            {/* Dev Simulator Modal */}
            {showDevSim && (
                <div className="dev-sim-overlay">
                    <div className="dev-sim-modal">
                        <div className="dev-sim-header">
                            <h3 className="dev-sim-title">
                                <span>OAuth Dev Simulator</span>
                                <span className="dev-sim-badge">Localhost</span>
                            </h3>
                            <button className="dev-sim-close" onClick={() => setShowDevSim(false)}>×</button>
                        </div>
                        
                        <div className="dev-sim-section">
                            <span className="dev-sim-section-label">Quick select mock account</span>
                            <div className="dev-sim-quick-list">
                                <button 
                                    type="button" 
                                    className="dev-sim-quick-btn"
                                    onClick={() => {
                                        setDevSimEmail(`${devSimProvider}-developer@roundbuy.com`);
                                        setDevSimName(`Mock ${devSimProvider.charAt(0).toUpperCase() + devSimProvider.slice(1)} Dev`);
                                    }}
                                >
                                    {devSimProvider}-developer@roundbuy.com
                                </button>
                                <button 
                                    type="button" 
                                    className="dev-sim-quick-btn"
                                    onClick={() => {
                                        setDevSimEmail(`test-${devSimProvider}-user@example.com`);
                                        setDevSimName(`Test ${devSimProvider.charAt(0).toUpperCase() + devSimProvider.slice(1)} User`);
                                    }}
                                >
                                    test-{devSimProvider}-user@example.com
                                </button>
                            </div>
                        </div>

                        <div className="dev-sim-section">
                            <span className="dev-sim-section-label">Or enter custom credentials</span>
                            <div className="dev-sim-input-group">
                                <input 
                                    type="email" 
                                    placeholder="Email Address" 
                                    className="dev-sim-input"
                                    value={devSimEmail}
                                    onChange={(e) => setDevSimEmail(e.target.value)}
                                />
                                <input 
                                    type="text" 
                                    placeholder="Full Name" 
                                    className="dev-sim-input"
                                    value={devSimName}
                                    onChange={(e) => setDevSimName(e.target.value)}
                                />
                            </div>
                        </div>

                        <button 
                            type="button" 
                            className="dev-sim-submit"
                            onClick={async () => {
                                setShowDevSim(false);
                                setLoading(true);
                                setSocialError('');
                                try {
                                    let result;
                                    if (devSimProvider === 'google') {
                                        result = await googleLogin(`mock-google-token-${Date.now()}`, devSimEmail);
                                    } else if (devSimProvider === 'apple') {
                                        result = await appleLogin(`mock-apple-token-${Date.now()}`, { 
                                            email: devSimEmail, 
                                            name: { firstName: devSimName.split(' ')[0] || 'Mock', lastName: devSimName.split(' ')[1] || 'User' } 
                                        });
                                    }
                                    
                                    if (result && result.success) {
                                        navigate('/search');
                                    } else {
                                        setSocialError(result?.message || `${devSimProvider} login failed.`);
                                    }
                                } catch (err) {
                                    setSocialError(err.message || 'Developer login error.');
                                } finally {
                                    setLoading(false);
                                }
                            }}
                        >
                            Confirm Mock {devSimProvider.charAt(0).toUpperCase() + devSimProvider.slice(1)} Login
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Register;

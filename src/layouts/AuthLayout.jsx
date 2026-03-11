import React from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../assets/logo-main.png';

const AuthLayout = ({ children }) => {
    return (
        <div className="auth-layout" style={{ minHeight: '100vh', display: 'flex', backgroundColor: '#ffffff' }}>
            {/* Left Column - Graphic/Marketing (hidden on mobile) */}
            <div className="auth-left-panel" style={{
                flex: 1,
                display: 'none',
                backgroundColor: '#f8fafc',
                borderRight: '1px solid #e2e8f0',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: '4rem',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <div style={{ position: 'relative', zIndex: 10 }}>
                    <h1 style={{ fontSize: '3rem', fontWeight: '800', color: '#0f172a', marginBottom: '1.5rem', lineHeight: '1.1' }}>
                        Buy and Sell<br />with Confidence.
                    </h1>
                    <p style={{ fontSize: '1.25rem', color: '#475569', maxWidth: '450px', lineHeight: '1.6' }}>
                        Join thousands of users finding great deals locally. Secure payments, verified users, and a seamless experience.
                    </p>
                </div>

                {/* Decorative background elements */}
                <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(9,177,186,0.1) 0%, rgba(255,255,255,0) 70%)' }}></div>
                <div style={{ position: 'absolute', bottom: '-20%', left: '-10%', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(239,71,111,0.05) 0%, rgba(255,255,255,0) 70%)' }}></div>
            </div>

            {/* Right Column - Form */}
            <div className="auth-right-panel" style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                maxWidth: '650px',
                width: '100%',
                margin: '0 auto',
                padding: '2rem'
            }}>
                <header style={{ paddingBottom: '2rem', display: 'flex', justifyContent: 'center' }}>
                    <Link to="/" style={{ display: 'inline-flex' }}>
                        <img src={logoImg} alt="RoundBuy Logo" style={{ height: '48px', width: 'auto' }} />
                    </Link>
                </header>

                <main style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                    <div style={{ width: '100%', maxWidth: '440px' }}>
                        {children}
                    </div>
                </main>
            </div>

            <style>{`
                @media (min-width: 1024px) {
                    .auth-left-panel {
                        display: flex !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default AuthLayout;

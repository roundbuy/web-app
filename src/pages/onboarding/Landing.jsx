import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    X, Search, MapPin, MessageCircle, ShieldCheck,
    Instagram, Apple, Mail, ArrowRight, CheckCircle2,
    Zap, Target, Clock, Star, Users, Leaf
} from 'lucide-react';
import Footer from '../../components/layout/Footer';
import SEOSchema from '../../components/common/SEOSchema';
import { useAuth } from '../../context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import AppleLogin from 'react-apple-signin-auth';
import '../../components/common/SocialButtons.css';
import './Landing.css';

const Landing = () => {
    const navigate = useNavigate();
    const { googleLogin, appleLogin, isAuthenticated } = useAuth();
    const [activePortfolioTab, setActivePortfolioTab] = useState('Men');
    const [activeProcessTab, setActiveProcessTab] = useState('Seller');

    // Dev Simulator state
    const [showDevSim, setShowDevSim] = useState(false);
    const [devSimProvider, setDevSimProvider] = useState(''); // 'google' or 'apple'
    const [devSimEmail, setDevSimEmail] = useState('');
    const [devSimName, setDevSimName] = useState('');

    const handleGoogleSuccess = async (credentialResponse) => {
        const result = await googleLogin(credentialResponse.credential);
        if (result.success) {
            navigate('/search');
        } else {
            alert(result.message || 'Google login failed');
        }
    };

    const handleAppleSuccess = async (response) => {
        if (response.error) {
            alert(response.error);
            return;
        }
        const result = await appleLogin(response.authorization.id_token, response.user);
        if (result.success) {
            navigate('/search');
        } else {
            alert(result.message || 'Apple login failed');
        }
    };

    const portfolioData = {
        'Women': [
            { id: 101, name: 'DRESSES', icon: '👗' },
            { id: 102, name: 'HANDBAGS', icon: '👜' },
            { id: 103, name: 'HEELS', icon: '👠' },
            { id: 104, name: 'ACCESSORIES', icon: '💍' }
        ],
        'Men': [
            { id: 201, name: 'BOOTS', icon: '👢' },
            { id: 202, name: 'JACKETS', icon: '🧥' },
            { id: 203, name: 'JEANS', icon: '👖' },
            { id: 204, name: 'SUITS', icon: '👔' }
        ],
        'Kids': [
            { id: 301, name: 'TOYS', icon: '🧸' },
            { id: 302, name: 'SCHOOL BAGS', icon: '🎒' },
            { id: 303, name: 'ONESIES', icon: '👶' },
            { id: 304, name: 'STROLLERS', icon: '🛒' }
        ],
        'Home': [
            { id: 401, name: 'VASES', icon: '🏺' },
            { id: 402, name: 'LAMPS', icon: '💡' },
            { id: 403, name: 'KITCHENWARE', icon: '🍳' },
            { id: 404, name: 'DECOR', icon: '🖼️' }
        ]
    };

    const actions = [
        { name: 'SELL & BUY', desc: 'Second-hand items' },
        { name: 'RENT', desc: 'Equipment & more' },
        { name: 'OFFER SERVICES', desc: 'Skills & help' },
        { name: 'FORM GROUPS', desc: 'Community events' },
        { name: 'GIVE', desc: 'Donate items' }
    ];

    return (
        <div className="landing-root">
            <SEOSchema type="Organization" />
            {/* 1. HERO SECTION */}
            <section className="section-hero">
                <div className="hero-bg-overlay"></div>
                <div className="hero-container container">
                    <div className="hero-top">
                        <button className="landing-close-btn" onClick={() => navigate('/search')}>
                            <X size={32} />
                        </button>
                    </div>

                    <div className="hero-content">
                        <div className="hero-card glass">
                            <h1 className="hero-title">
                                Buy & Sell second-hand around you, and save your energy, cash and time
                            </h1>
                            <p className="hero-subtitle">Sign up now and join the marketplace for everything from clothes to home, and anything really</p>

                            <div className="auth-options">
                                <button className="auth-btn btn-instagram" onClick={() => navigate('/register')}><Instagram size={20} /> Sign up with Instagram</button>
                                
                                <AppleLogin
                                    authOptions={{
                                        clientId: import.meta.env.VITE_APPLE_CLIENT_ID || 'com.buyaround.roundbuy.web',
                                        redirectURI: import.meta.env.VITE_APPLE_REDIRECT_URI || window.location.origin,
                                        scope: "name email",
                                        responseMode: "fragment",
                                        usePopup: true
                                    }}
                                    callback={handleAppleSuccess}
                                    render={(props) => (
                                        <button
                                            type="button"
                                            className="auth-btn btn-apple"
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
                                            <Apple size={20} /> Sign up with Apple
                                        </button>
                                    )}
                                />

                                {window.location.hostname === 'localhost' ? (
                                    <button
                                        type="button"
                                        className="auth-btn btn-google"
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
                                            onSuccess={handleGoogleSuccess}
                                            onError={() => alert('Google login failed')}
                                            useOneTap
                                            shape="circle"
                                            theme="filled_blue"
                                            text="signup_with"
                                            width="368px"
                                        />
                                    </div>
                                )}
                                
                                <button className="auth-btn btn-signup-free" onClick={() => navigate('/register')}>SIGN UP FOR FREE</button>
                            </div>

                            <div className="hero-dots">
                                <span></span><span className="active"></span><span></span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. PORTFOLIO SECTION */}
            <section className="section-portfolio">
                <div className="container portfolio-inner glass">


                    <div className="portfolio-header">
                        <h2>POPULAR ON ROUNDBUY</h2>
                        <div className="portfolio-tabs-wrapper">
                            <div className="portfolio-tabs">
                                {Object.keys(portfolioData).map(cat => (
                                    <button
                                        key={cat}
                                        className={`portfolio-tab ${activePortfolioTab === cat ? 'active' : ''}`}
                                        onClick={() => setActivePortfolioTab(cat)}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="portfolio-body">
                        <div className="most-searched">
                            <h3>MOST SEARCHED ITEMS THIS WEEK</h3>
                            <div className="searched-grid">
                                {portfolioData[activePortfolioTab].map(item => (
                                    <div key={item.id} className="searched-card">
                                        <div className="searched-box"></div>
                                        <div className="searched-name">{item.name}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="can-do-section">
                            <h3>YOU CAN DO MANY THINGS:</h3>
                            <div className="actions-grid">
                                {actions.map(action => (
                                    <div key={action.name} className="action-card">
                                        <div className="action-box"></div>
                                        <div className="action-name">{action.name}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. PROBLEM SECTION */}
            <section className="section-problem">
                <div className="container">
                    <div className="problem-box">
                        <p>
                            Selling & Buying at online platforms is a pain. Listing items is time consumingly slow.
                            Packing, sending and waiting how frustrating, only to get defected item, in an broken box.
                            You can make a reclamation? Wait for offers, but is the maker reliable? What a frustaration.
                            Doesn't need to be, we have a solution for you...
                        </p>
                    </div>
                </div>
            </section>

            {/* 4. SOLUTION FEATURES SECTION */}
            <section className="section-solution-features">
                <div className="container">
                    <div className="solution-header">
                        <h2>Roundbuy: the all-in-one resale platform toolkit</h2>
                        <p>Roundbuy is the best all rounded solution to help you to sell faster, make better choices when buying and selling, and get extra cash with business</p>
                        <button className="btn-learn-more">Learn Roundbuy</button>
                    </div>

                    <div className="features-grid">
                        {[
                            { title: 'Local Impact', desc: 'Support your neighborhood economy by buying and selling local.', icon: Leaf },
                            { title: 'Zero Waste', desc: 'Give items a second life and reduce landfill waste meaningfully.', icon: Zap },
                            { title: 'Verified Users', desc: 'Shop with confidence using our neighbor verification system.', icon: ShieldCheck },
                            { title: 'Smart Search', desc: 'Find exactly what you need with our advanced AI map search.', icon: Search },
                            { title: 'Instant Chat', desc: 'Connect instantly with sellers through our secure private messaging.', icon: MessageCircle },
                            { title: 'Flexible Logistics', desc: 'Choose from local pickup, delivery, or secure meeting points.', icon: MapPin }
                        ].map((feature, i) => (
                            <div key={i} className="feature-item">
                                <div className="feature-marker">
                                    <feature.icon size={20} />
                                    <span>{feature.title}</span>
                                </div>
                                <p>{feature.desc}</p>
                                <a href="#" className="learn-more-link">Learn more <ArrowRight size={14} /></a>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 5. SOLUTION BENEFITS SECTION */}
            <section className="section-solution-benefits">
                <div className="container">
                    <div className="benefits-header">
                        <span className="badge-blue">CHOICE IMPACT</span>
                        <h2>Roundbuy means easier more time for yourself and extra cash</h2>
                    </div>

                    <div className="benefits-grid">
                        <div className="benefit-card without-roundbuy">
                            <X className="close-icon-top" size={20} />
                            <h3>Without Roundbuy</h3>
                            <ul className="benefit-list">
                                <li><X size={16} className="fail-icon" /> High shipping & handling costs</li>
                                <li><X size={16} className="fail-icon" /> Slow and awkward communication</li>
                                <li><X size={16} className="fail-icon" /> Untrustworthy anonymous sellers</li>
                                <li><X size={16} className="fail-icon" /> Complex and risky return policies</li>
                            </ul>
                        </div>
                        <div className="benefit-card with-roundbuy">
                            <X className="close-icon-top" size={20} />
                            <h3>With Roundbuy</h3>
                            <ul className="benefit-list">
                                <li><CheckCircle2 size={16} className="success-icon" /> Save 100% on shipping with local pickup</li>
                                <li><CheckCircle2 size={16} className="success-icon" /> Instant private neighborhood chat</li>
                                <li><CheckCircle2 size={16} className="success-icon" /> Verified neighbor profiles & ratings</li>
                                <li><CheckCircle2 size={16} className="success-icon" /> Secure, high-quality local transactions</li>
                                <li><CheckCircle2 size={16} className="success-icon" /> Sustainable community impact</li>
                            </ul>
                            <div className="benefit-footer">
                                <button className="btn-start-roundbuy">Start up for Roundbuy</button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 6. PROCESS (HOW IT WORKS) SECTION */}
            <section className="section-how-it-works">
                <div className="container">
                    <div className="how-it-works-header">
                        <h2>HOW IT WORKS</h2>
                        <div className="process-tabs">
                            <button
                                className={`process-tab ${activeProcessTab === 'Seller' ? 'active' : ''}`}
                                onClick={() => setActiveProcessTab('Seller')}
                            >
                                Seller
                            </button>
                            <button
                                className={`process-tab ${activeProcessTab === 'Buyer' ? 'active' : ''}`}
                                onClick={() => setActiveProcessTab('Buyer')}
                            >
                                Buyer
                            </button>
                        </div>
                    </div>

                    <div className="process-grid">
                        {(activeProcessTab === 'Seller' ? [
                            { title: 'Set Location', icon: '📍', desc: 'Identify your neighborhood and where you want to sell.' },
                            { title: 'List Item', icon: '📝', desc: 'Take quick photos and set your price in under 30 seconds.' },
                            { title: 'Sell around you', icon: '🤝', desc: 'Meet your neighbor and complete the sale instantly.' }
                        ] : [
                            { title: 'Set Location', icon: '📍', desc: 'Find amazing hidden gems right in your own backyard.' },
                            { title: 'Browse Items', icon: '🔍', desc: 'Explore categories or use the map to find nearby deals.' },
                            { title: 'Buy around you', icon: '🛒', desc: 'Chat with the seller and pick up your item today.' }
                        ]).map((step, i) => (
                            <div key={i} className="process-step">
                                <div className="step-card">
                                    <div className="step-icon">{step.icon}</div>
                                </div>
                                <h4>{step.title}</h4>
                                <p>{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 7. VALUES PROPOSITIONS */}
            <section className="section-values">
                <div className="container">
                    <div className="values-header">
                        <h2>Roundbuy: The Greenest Way to Shop</h2>
                        <p>Every item bought second-hand locally is a win for the planet. By staying in your neighborhood, you eliminate long-haul logistics and packaging waste.</p>
                        <p>Our platform is built on three core pillars: Environmental Sustainability, Community Trust, and Radically Better Value.</p>
                        <p>Join thousands of neighbors who are making the smarter, greener choice every single day with Roundbuy.</p>
                        <button className="btn-learn-roundbuy">Learn Roundbuy</button>
                    </div>

                    <div className="values-grid">
                        {[
                            { title: 'Local Sourcing', desc: 'Reduce your carbon footprint by shopping directly from your neighbors.', icon: Leaf },
                            { title: 'Neighborhood Trust', desc: 'Building stronger communities through verified local transactions.', icon: ShieldCheck },
                            { title: 'Circular Economy', desc: 'Keeping products in use longer and out of landfills effectively.', icon: Zap },
                            { title: 'Transparent Deals', desc: 'No hidden fees or complex logistics, just simple local exchanges.', icon: ArrowRight },
                            { title: 'Safe Meetings', desc: 'Secure neighborhood meeting points verified by our community.', icon: MapPin },
                            { title: 'Instant Support', desc: 'Get help whenever you need it from our dedicated local team.', icon: MessageCircle }
                        ].map((item, i) => (
                            <div key={i} className="value-item">
                                <div className="value-marker">
                                    <item.icon size={18} />
                                    <span>{item.title}</span>
                                </div>
                                <p>{item.desc}</p>
                                <a href="#" className="learn-more-link">Learn more <ArrowRight size={14} /></a>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 8. SOCIAL PROOF SECTION */}
            <section className="section-social-proof">
                <div className="container">
                    <div className="social-header">
                        <span className="badge-outline">Testimonials</span>
                        <h2>What the users say</h2>
                        <p>Over 700+ people are already using Roundbuy resale platform to sell & buy second-hand and so much more.</p>
                    </div>

                    <div className="testimonials-grid">
                        {[
                            { handle: 'alex_hood', text: 'Found a mountain bike just 2 blocks away! Saved £200 compared to new.' },
                            { handle: 'sarah_moms', text: 'Selling outgrown kids clothes was so easy. Local pickup meant no packing!' },
                            { handle: 'vintage_vibe', text: 'The business plan is perfect for my shop. Great dashboard and analytics.' },
                            { handle: 'jim_diy', text: 'Love that I can rent tools from neighbors instead of buying for one-time use.' },
                            { handle: 'kelly_local', text: 'A much more personal experience. I actually know who I am buying from.' },
                            { handle: 'mike_urban', text: 'The map feature makes it so convenient to find things on my way home.' }
                        ].map((t, i) => (
                            <div key={i} className="testimonial-card">
                                <div className="testimonial-user">
                                    <div className="user-avatar">👤</div>
                                    <div className="user-info">
                                        <span className="user-handle">@{t.handle}</span>
                                        <div className="user-stars">
                                            {[1, 2, 3, 4, 5].map(s => <Star key={s} size={12} fill="#FFD700" color="#FFD700" />)}
                                        </div>
                                    </div>
                                </div>
                                <p>{t.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 9. PLANS PRICING SECTION */}
            <section className="section-pricing">
                <div className="container">
                    <div className="pricing-title-area">
                        <h2>Pick your plan, choose your membership</h2>
                        <p>Detailed comparison of features and benefits for every user type</p>
                    </div>
                </div>

                <div className="container">
                    <div className="business-pricing-section">
                        <h3 className="pricing-subgroup-title">Plans for private users:</h3>
                        <div className="plans-grid">
                            {[
                                {
                                    name: 'Free',
                                    price: '£0.00',
                                    subtitle: 'per individual/month',
                                    features: ['Unlimited listings', 'Basic map search', '10 private chats', 'Standard support'],
                                    btnClass: 'btn-outline',
                                    btnText: 'Sign up for free'
                                },
                                {
                                    name: 'Personal',
                                    price: '£84.99',
                                    subtitle: 'per individual/month',
                                    features: ['Featured listings', 'Priority search rank', 'Unlimited chats', 'Pro dashboard'],
                                    btnClass: 'btn-primary',
                                    btnText: 'Buy now'
                                },
                                {
                                    name: 'Family',
                                    price: '£104.99',
                                    subtitle: 'up to 6 people/month',
                                    features: ['All Premium features', '0% selling fees', 'Verification badge', '24/7 VIP support'],
                                    btnClass: 'btn-primary',
                                    btnText: 'Buy now'
                                }
                            ].map(plan => (
                                <div key={plan.name} className="plan-card">
                                    <div className="plan-card-header">
                                        <h4>Roundbuy {plan.name}</h4>
                                        <div className="plan-price">
                                            <span className="amount">{plan.price}</span>
                                            <span className="period">{plan.subtitle}</span>
                                        </div>
                                        <a href="#" className="plan-details-link">See details</a>
                                    </div>
                                    <div className="plan-card-body">
                                        <button className={`btn-plan-action ${plan.btnClass}`}>{plan.btnText}</button>
                                        <div className="features-group">
                                            <p className="features-label">Top features</p>
                                            <ul className="plan-features">
                                                {plan.features.map((f, idx) => (
                                                    <li key={idx}>
                                                        <CheckCircle2 size={16} className="feature-check" />
                                                        <span>{f}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="business-pricing-section">
                        <h3 className="pricing-subgroup-title">Plans for business users:</h3>
                        <div className="plans-grid secondary-plans">
                            {[
                                { name: 'Voice plan', price: 'Contact us', features: ['Bulk listing upload', 'Storefront profile', 'Advanced analytics', 'Email marketing'] },
                                { name: 'Purple plan', price: 'Contact us', features: ['Inventory sync', 'Multiple locations', 'Team access', 'API access'] },
                                { name: 'Blue plan', price: 'Contact us', features: ['Enterprise white-label', 'Dedicated manager', 'Custom integrations', 'Full SLA support'] }
                            ].map(plan => (
                                <div key={plan.name} className="plan-card business">
                                    <div className="plan-card-header">
                                        <h4>{plan.name}</h4>
                                        <div className="plan-price">
                                            <span className="amount">{plan.price}</span>
                                        </div>
                                    </div>
                                    <div className="plan-card-body">
                                        <button className="btn-plan-action btn-outline">Contact sales</button>
                                        <ul className="plan-features">
                                            {plan.features.map((f, idx) => (
                                                <li key={idx}>
                                                    <CheckCircle2 size={16} className="feature-check" />
                                                    <span>{f}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="pricing-footer">
                        <button className="btn-sign-up-now">Sign up now</button>
                        <a href="#" className="plans-and-pricing-link">Plans & pricing <ArrowRight size={14} /></a>
                    </div>
                </div>
            </section>

            {/* 10. CALL TO ACTION (CTA) SECTION */}
            <section className="section-cta">
                <div className="container cta-container">
                    <div className="cta-content">
                        <h2>Sell & Buy around you - fast listing, quickest sales, greatest choice and buyers around you</h2>
                        <p>Last months of June membership access to the resale platform + discover 40k+ ads of cool products. Cancel anytime.</p>
                        <div className="cta-actions">
                            <button className="btn-signup-roundbuy" onClick={() => navigate('/register')}>Start up for Roundbuy</button>
                            <a href="#" className="start-up-link" onClick={() => navigate('/search')}>Start up for Roundbuy <ArrowRight size={16} /></a>
                        </div>
                    </div>
                    <div className="cta-visual">
                        <div className="cta-stats-badge">
                            <div className="heart-icon">❤️</div>
                            <div className="stats-text">
                                <strong>27,780 users</strong>
                                <span>joined Roundbuy in the last 7 days</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <Footer />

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
                                        alert(result?.message || `${devSimProvider} login failed.`);
                                    }
                                } catch (err) {
                                    alert(err.message || 'Developer login error.');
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

export default Landing;

import React from 'react';
import { Link } from 'react-router-dom';
import { FaInstagram, FaLinkedin, FaFacebook } from 'react-icons/fa';
import logoImg from '../../assets/logo-main.png';
import './Footer.css';

const Footer = () => {
    return (
        <footer className="footer" style={{ width: '100%', backgroundColor: '#001C64', borderTop: 'none' }}>
            <div className="container footer-container">
                {/* Logo */}
                <div className="footer-logo" style={{ backgroundColor: 'white', display: 'inline-block', padding: '8px 16px', borderRadius: '8px', marginBottom: '30px' }}>
                    <img src={logoImg} alt="RoundBuy" style={{ height: '40px', width: 'auto' }} />
                </div>

                {/* Top Navigation Links */}
                <div className="footer-top-links">
                    <Link to="/advertising">Advertising</Link>
                    <Link to="/sustainability">Sustainability</Link>
                    <Link to="/safety-trust">Safety & Trust</Link>
                    <Link to="/selling-buying">Selling & Buying</Link>
                </div>

                {/* Main Navigation Sections */}
                <div className="footer-nav">
                    <div className="footer-nav-left">
                        <Link to="/help">Help</Link>
                        <Link to="/contact">Contact</Link>
                        <Link to="/fees">Fees</Link>
                        <Link to="/memberships">Memberships</Link>
                        <Link to="/how-it-works">How It Works</Link>
                        <Link to="/security">Security</Link>
                        <Link to="/apps">Apps</Link>
                        <Link to="/modern-slavery">Modern Slavery Statement</Link>
                    </div>
                    <div className="footer-nav-right">
                        <span className="footer-countries">Countries we Operate in</span>
                    </div>
                </div>

                {/* Secondary Navigation */}
                <div className="footer-secondary-nav">
                    <Link to="/about">About</Link>
                    <Link to="/newsroom">Newsroom</Link>
                    <Link to="/partners">Partners</Link>
                    <Link to="/updates">Updates</Link>
                    <Link to="/accessibility">Accessibility</Link>
                    <Link to="/privacy">Privacy</Link>
                    <Link to="/patents">Patents</Link>
                    <Link to="/cookies">Cookies</Link>
                    <Link to="/legal">Legal</Link>
                    <Link to="/disclaimer">Disclaimer</Link>
                    <Link to="/complaints">Complaints</Link>
                </div>

                {/* Company Information */}
                <div className="footer-info">
                    <p>
                        RoundBuy is the trading name for RoundBuy Ltd – an incorporated company based in United Kingdom, providing an online marketplace for its users to sell & buy products and services. RoundBuy Ltd is registered in Companies House with company no. 15651704, and complies with legislation of United Kingdom. RoundBuy Ltd is registered in England, company registration number 15651704. Its registered office address is: 85 Great Portland Street, First Floor, London W1W 7LT, United Kingdom.
                    </p>

                    <div className="footer-disclaimers">
                        <p>
                            <span className="disclaimer-number">1</span> All screen images are for illustrative purposes only.
                        </p>
                        <p>
                            <span className="disclaimer-number">1</span> Rewards are earned as points under the RoundBuy rewards programme. To start earning, you must be enrolled in RoundBuy. If you are not yet enrolled, you can sign up in the RoundBuy app. RoundBuy <Link to="/terms">Terms and conditions</Link> apply. See our <Link to="/questions">Questions & Answers</Link> for details. <Link to="/legal-notices">Legal notices & Disclaimers here</Link>.
                        </p>
                        <p>
                            <span className="disclaimer-number">2</span> An account is required to Sell & Buy products and services at RoundBuy. Fees apply when paying memberships or upgrades, Visibility Ads & Boosts or Buyer's Fees. See <Link to="/fees">Fees</Link>, <Link to="/legal-notices">Legal notices & Disclaimers here</Link>.
                        </p>
                        <p>
                            <span className="disclaimer-number">3</span> An account with RoundBuy is required to search & find products and services. Fees apply when paying memberships or upgrades, Visibility Ads & Boosts or Buyer's Fees. See <Link to="/fees">Fees</Link>, <Link to="/terms">Terms and limitations</Link> apply. <Link to="/legal-notices">Legal notices & Disclaimers here</Link>.
                        </p>
                    </div>
                </div>

                {/* Divider */}
                <div className="footer-divider"></div>

                {/* Social Media and App Badges */}
                <div className="footer-social-apps">
                    <div className="footer-social">
                        <a href="https://instagram.com/roundbuy" target="_blank" rel="noopener noreferrer">
                            <FaInstagram />
                        </a>
                        <a href="https://linkedin.com/company/roundbuy" target="_blank" rel="noopener noreferrer">
                            <FaLinkedin />
                        </a>
                        <a href="https://facebook.com/roundbuy" target="_blank" rel="noopener noreferrer">
                            <FaFacebook />
                        </a>
                    </div>
                    <div className="footer-app-badges">
                        <a href="https://play.google.com/store" target="_blank" rel="noopener noreferrer">
                            <img src="/google-play-badge.png" alt="Get it on Google Play" />
                        </a>
                        <a href="https://apps.apple.com" target="_blank" rel="noopener noreferrer">
                            <img src="/app-store-badge.png" alt="Download on the App Store" />
                        </a>
                    </div>
                </div>

                {/* Bottom Links */}
                <div className="footer-bottom-links">
                    <Link to="/privacy-centre">Privacy centre</Link>
                    <Link to="/cookie-policy">Cookie policy</Link>
                    <Link to="/do-not-sell">Do Not Sell My Personal Information</Link>
                    <Link to="/terms">Terms & Condition</Link>
                    <Link to="/platform">Our Platform</Link>
                </div>

                {/* Copyright */}
                <div className="footer-copyright">
                    <p>© 2010-2025 RoundBuy Inc ®</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;

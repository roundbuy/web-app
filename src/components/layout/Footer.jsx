import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Linkedin, Facebook } from 'lucide-react';
import logoImg from '../../assets/Logo-green.png'; 
import './Footer.css';

const Footer = () => {
    return (
        <footer className="footer-premium">
            <div className="footer-container">
                {/* Row 1: Logo */}
                <div className="footer-row-logo">
                    <img src={logoImg} alt="RoundBuy" className="footer-logo-img" />
                </div>

                <div className="footer-divider-full"></div>

                {/* Row 2: Link Columns */}
                <div className="footer-row-links">
                    <div className="footer-links-grid">
                        <div className="footer-col">
                            <h4>Roundbuy</h4>
                            <Link to="/about">About Us</Link>
                            <Link to="/green-future">Green Future</Link>
                            <Link to="/sustainability">Sustainability</Link>
                            <Link to="/accessibility">Accessibility</Link>
                            <Link to="/press">Press</Link>
                        </div>
                        <div className="footer-col">
                            <h4>Sell & Buy</h4>
                            <Link to="/how-it-works">How It Works</Link>
                            <Link to="/walking-distance">Walking Distance</Link>
                            <Link to="/pick-up">Pick It Up Yourself</Link>
                            <Link to="/loyalty">Loyalty Programs</Link>
                            <Link to="/fees">Fee Schedule</Link>
                        </div>
                        <div className="footer-col">
                            <h4>Help</h4>
                            <Link to="/contact">Contact Us</Link>
                            <Link to="/account/support">Customer support</Link>
                            <Link to="/safety-guidelines">Safety Guidelines</Link>
                            <Link to="/platform">Our Platform</Link>
                            <Link to="/apps">Mobile Apps</Link>
                        </div>
                        <div className="footer-col">
                            <h4>Legal</h4>
                            <Link to="/terms">Terms</Link>
                            <Link to="/privacy">Privacy</Link>
                            <Link to="/cookies-policy">Cookies</Link>
                            <Link to="/license">License</Link>
                            <Link to="/patents">Patents</Link>
                        </div>
                    </div>
                </div>

                {/* Row 3: Copyright Row */}
                <div className="footer-row-copyright">
                    <span className="copyright-text">© 2020-2026 RoundBuy Inc ®</span>
                    <span className="countries-text">Countries we Operate in</span>
                </div>

                <div className="footer-divider-full"></div>

                {/* Row 4: Social and Apps */}
                <div className="footer-row-social-apps">
                    <div className="social-icons">
                        <a href="#"><Instagram size={22} strokeWidth={1.5} /></a>
                        <a href="#"><Linkedin size={22} strokeWidth={1.5} /></a>
                        <a href="#"><Facebook size={22} strokeWidth={1.5} /></a>
                    </div>
                    <div className="app-badges">
                        <a href="#" className="badge-link">
                            <img src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" alt="Google Play" />
                        </a>
                        <a href="#" className="badge-link">
                            <img src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg" alt="App Store" />
                        </a>
                    </div>
                </div>

                <div className="footer-divider-full"></div>

                {/* Row 5: Final Bottom Links */}
                <div className="footer-row-bottom-links">
                    <Link to="/do-not-sell">Do Not Sell My Personal Information</Link>
                    <Link to="/modern-slavery">Modern Slavery Statement</Link>
                    <Link to="/platform">Our Platform</Link>
                    <Link to="/policy-updates">Policy Updates</Link>
                    <Link to="/about">RoundBuy Inc.</Link>
                </div>
            </div>
        </footer>
    );
};

export default Footer;

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Search, Mail, Bell, Globe, Menu, User } from 'lucide-react';
import HamburgerMenu from './HamburgerMenu';
import logoImg from '../../assets/logo-main.png';
import './Navbar.css';

const Navbar = ({ onSearch }) => {
    const { isAuthenticated, user } = useAuth();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [distanceUnit, setDistanceUnit] = useState('metres'); // 'metres' or 'time'
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleSearch = (e) => {
        e.preventDefault();
        if (onSearch) {
            onSearch(searchQuery);
        }
    };

    return (
        <nav className="navbar">
            <div className="container navbar-container">
                {/* Logo */}
                <Link to="/" className="navbar-logo" style={{ display: 'flex', alignItems: 'center' }}>
                    <img src={logoImg} alt="RoundBuy Logo" style={{ height: '40px', width: 'auto' }} />
                </Link>

                {/* Left Toggle: Walking distance */}
                <div className="walking-distance-toggle">
                    <span
                        className={`toggle-label ${distanceUnit === 'metres' ? 'active' : ''}`}
                        onClick={() => setDistanceUnit('metres')}
                    >
                        Walking distance<br />metres / time
                    </span>
                </div>

                {/* Integrated Search Bar */}
                <form className="navbar-search" onClick={() => navigate('/')} onSubmit={handleSearch}>
                    <div className="search-input-wrapper">
                        <Search className="search-icon" size={20} />
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search Around You"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </form>

                {/* Right Actions */}
                <div className="navbar-actions">
                    <button className="icon-btn" title="Messages">
                        <Mail size={22} strokeWidth={1.5} />
                        <span className="notification-dot"></span>
                    </button>

                    <button className="icon-btn" title="Notifications">
                        <Bell size={22} strokeWidth={1.5} />
                    </button>

                    <button className="icon-btn globe-btn" title="Language">
                        <Globe size={18} strokeWidth={1.5} />
                        <span className="lang-text">ENG</span>
                    </button>

                    <button className="icon-btn menu-btn" title="Menu" onClick={() => setIsMenuOpen(true)}>
                        <Menu size={24} strokeWidth={1.5} />
                    </button>
                </div>
            </div>

            {/* Hamburger Menu Drawer */}
            <HamburgerMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
        </nav>
    );
};

export default Navbar;

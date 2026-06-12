import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCountry } from '../../context/CountryContext';
import { useTranslation } from '../../context/TranslationContext';
import { Search, Mail, Bell, Globe, Menu, User, Clock, MapPin, ChevronDown } from 'lucide-react';
import HamburgerMenu from './HamburgerMenu';
import logoImg from '../../assets/logo-main.png';
import './Navbar.css';

const Navbar = ({ onSearch }) => {
    const { isAuthenticated, user } = useAuth();
    const { currentLanguage } = useTranslation();
    const { country, flag, openModal } = useCountry();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Walking Distance State
    const [distanceValue, setDistanceValue] = useState(5);
    const [distanceUnit, setDistanceUnit] = useState('time'); // 'time' or 'metres'
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const queryParams = new URLSearchParams(location.search);
    const q = queryParams.get('q');

    // Sync search query with URL
    useEffect(() => {
        if (q !== null) {
            setSearchQuery(q);
        }
    }, [q]);

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (onSearch) {
            onSearch(searchQuery);
        } else {
            const url = searchQuery.trim() !== ''
                ? `/search?q=${encodeURIComponent(searchQuery)}`
                : '/search';
            navigate(url);
        }
    };

    const timeOptions = [5, 10, 15, 20, 30];
    const distanceOptions = [500, 1000, 1500, 2000, 3000];

    return (
        <nav className="navbar">
            <div className="container-full navbar-container">
                {/* Logo */}
                <Link to="/" className="navbar-logo">
                    <img src={logoImg} alt="RoundBuy Logo" />
                </Link>

                {/* Interactive Walking Distance Badge */}
                <div className="walking-distance-container" ref={dropdownRef}>
                    <div
                        className={`walking-badge ${isDropdownOpen ? 'active' : ''}`}
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    >
                        <div className="badge-icon">
                            {distanceUnit === 'time' ? <Clock size={14} /> : <MapPin size={14} />}
                        </div>
                        <div className="badge-text">
                            <span className="badge-label">WALKING DISTANCE</span>
                            <span className="badge-value">
                                {distanceValue}{distanceUnit === 'time' ? ' mins' : 'm'} / {distanceUnit}
                            </span>
                        </div>
                        <ChevronDown size={14} className={`chevron ${isDropdownOpen ? 'rotated' : ''}`} />
                    </div>

                    {isDropdownOpen && (
                        <div className="walking-dropdown">
                            <div className="unit-toggle">
                                <button
                                    className={distanceUnit === 'time' ? 'active' : ''}
                                    onClick={() => setDistanceUnit('time')}
                                >
                                    Time
                                </button>
                                <button
                                    className={distanceUnit === 'metres' ? 'active' : ''}
                                    onClick={() => setDistanceUnit('metres')}
                                >
                                    Metres
                                </button>
                            </div>
                            <div className="options-list">
                                {(distanceUnit === 'time' ? timeOptions : distanceOptions).map(val => (
                                    <div
                                        key={val}
                                        className={`option-item ${distanceValue === val ? 'selected' : ''}`}
                                        onClick={() => {
                                            setDistanceValue(val);
                                            setIsDropdownOpen(false);
                                        }}
                                    >
                                        {val}{distanceUnit === 'time' ? ' mins' : 'm'}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Integrated Search Bar */}
                <form className="navbar-search" onSubmit={handleSearch}>
                    <div className="search-input-wrapper">
                        <Search
                            className="search-icon clickable"
                            size={20}
                            onClick={handleSearch}
                        />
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
                    {isAuthenticated ? (
                        <>
                            <button className="icon-btn" title="Messages">
                                <Mail size={22} strokeWidth={1.5} />
                                <span className="notification-dot"></span>
                            </button>

                            <button className="icon-btn" title="Notifications">
                                <Bell size={22} strokeWidth={1.5} />
                            </button>
                        </>
                    ) : (
                        <div className="navbar-guest-actions">
                            <button className="navbar-auth-btn" onClick={() => navigate('/login')}>Login</button>
                            <span className="navbar-auth-divider">|</span>
                            <button className="navbar-auth-btn" onClick={() => navigate('/register')}>Register</button>
                        </div>
                    )}

                    <div className="navbar-selectors">
                        <button 
                            className="icon-btn country-btn" 
                            title="Select your country"
                            onClick={openModal}
                        >
                            <span className="country-flag">{flag}</span>
                            <span className="selector-text">{country?.code || 'UK'}</span>
                        </button>

                        <button
                            className="icon-btn globe-btn"
                            title="Language"
                            onClick={() => navigate('/account/country', { state: { defaultView: 'language' } })}
                        >
                            <Globe size={18} strokeWidth={1.5} />
                            <span className="selector-text">{currentLanguage.toUpperCase()}</span>
                        </button>
                    </div>

                    <button id="tour-user-menu" className="icon-btn menu-btn" title="Menu" onClick={() => setIsMenuOpen(true)}>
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

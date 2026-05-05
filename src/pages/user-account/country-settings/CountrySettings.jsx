import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../../context/TranslationContext';
import { useLocation } from 'react-router-dom';
import { ChevronRight, Loader2, Globe, DollarSign, Ruler } from 'lucide-react';
import settingsService from '../../../services/settingsService';
import './CountrySettings.css';

// Sub-pages
import CurrencySelection from './sub-pages/CurrencySelection';
import LanguageSelection from './sub-pages/LanguageSelection';
import { SUPPORTED_LANGUAGES } from '../../../context/TranslationContext';

const CountrySettings = () => {
    const { t, currentLanguage } = useTranslation();
    const location = useLocation();
    const [isLoading, setIsLoading] = useState(true);
    
    // Default to 'language' if we navigate from the header globe button
    const initialView = location.state?.defaultView || 'menu';
    const [currentView, setCurrentView] = useState(initialView); // 'menu', 'currency', 'language', 'measurement'
    const [userPreferences, setUserPreferences] = useState({
        currency_name: '',
        currency_symbol: '',
        language_name: '',
        measurement_unit: 'Kilometers (km)',
    });

    useEffect(() => {
        fetchUserPreferences();
    }, [currentLanguage]);

    const fetchUserPreferences = async () => {
        try {
            setIsLoading(true);
            const response = await settingsService.getUserPreferences();
            
            // Mock fetching from local storage for measurement unit (parity with mobile)
            const savedUnit = localStorage.getItem('measurementUnit') || 'km'; 
            let unitLabel = 'Kilometers (km)';
            if (savedUnit === 'mi') unitLabel = 'Miles (mi)';
            if (savedUnit === 'm') unitLabel = 'Meters (m)';

            if (response.success && response.data?.preferences) {
                const prefs = response.data.preferences;
                const langObj = SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage);
                setUserPreferences({
                    currency_name: prefs.currency_name || 'Not set',
                    currency_symbol: prefs.currency_symbol || '',
                    language_name: langObj ? langObj.name : 'English',
                    measurement_unit: unitLabel,
                });
            }
        } catch (error) {
            console.error('Error fetching user preferences:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCurrencySelect = (currency) => {
        setUserPreferences(prev => ({
            ...prev,
            currency_name: currency.name,
            currency_symbol: currency.symbol,
        }));
    };

    if (currentView === 'currency') {
        return <CurrencySelection onBack={() => setCurrentView('menu')} onSelect={handleCurrencySelect} />;
    }

    if (currentView === 'language') {
        return <LanguageSelection onBack={() => setCurrentView('menu')} />;
    }

    if (isLoading) {
        return (
            <div className="cs-loading-state">
                <Loader2 className="spinner" size={32} />
                <p>{t('account.loading_prefs', 'Loading your preferences...')}</p>
            </div>
        );
    }

    return (
        <div className="country-settings-container">
            <h3 className="cs-section-heading">{t('account.country_settings', 'Country Settings')}</h3>

            <div className="cs-menu-list">
                {/* Currency */}
                <button className="cs-menu-btn" onClick={() => setCurrentView('currency')}>
                    <div className="cs-menu-left">
                        <div className="cs-icon-bg"><DollarSign size={20} color="#4b5563" /></div>
                        <span className="cs-menu-label">{t('account.currency', 'Currency')}</span>
                    </div>
                    <div className="cs-menu-right">
                        <span className="cs-menu-val">
                            {userPreferences.currency_symbol} {userPreferences.currency_name}
                        </span>
                        <ChevronRight size={20} color="#9ca3af" />
                    </div>
                </button>

                {/* Language */}
                <button className="cs-menu-btn" onClick={() => setCurrentView('language')}>
                    <div className="cs-menu-left">
                        <div className="cs-icon-bg"><Globe size={20} color="#4b5563" /></div>
                        <span className="cs-menu-label">{t('account.language', 'Language')}</span>
                    </div>
                    <div className="cs-menu-right">
                        <span className="cs-menu-val">{userPreferences.language_name}</span>
                        <ChevronRight size={20} color="#9ca3af" />
                    </div>
                </button>

                {/* Measurement Units */}
                <button className="cs-menu-btn" onClick={() => alert('Measurement unit selection logic to be added')}>
                    <div className="cs-menu-left">
                        <div className="cs-icon-bg"><Ruler size={20} color="#4b5563" /></div>
                        <span className="cs-menu-label">{t('account.measurement', 'Measurement Units')}</span>
                    </div>
                    <div className="cs-menu-right">
                        <span className="cs-menu-val">{userPreferences.measurement_unit}</span>
                        <ChevronRight size={20} color="#9ca3af" />
                    </div>
                </button>
            </div>
            
            <p className="cs-copyright">{t('account.copyright', '© 2020-2026 RoundBuy Inc ®')}</p>
        </div>
    );
};

export default CountrySettings;

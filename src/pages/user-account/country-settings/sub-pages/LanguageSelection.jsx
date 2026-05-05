import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../../../context/TranslationContext';
import { ChevronLeft, Search, Check, Loader2, Globe } from 'lucide-react';
import './CountrySettingsSub.css';

const LanguageSelection = ({ onBack }) => {
    const { t, currentLanguage, changeLanguage, getAvailableLanguages } = useTranslation();
    const [searchQuery, setSearchQuery] = useState('');
    const [languages, setLanguages] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchLanguages();
    }, []);

    const fetchLanguages = async () => {
        try {
            const langs = await getAvailableLanguages();
            setLanguages(langs);
        } catch (error) {
            console.error('Error loading languages:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredLanguages = languages.filter(l => 
        l.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        l.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.native_name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSelect = (lang) => {
        changeLanguage(lang.code);
        onBack();
    };

    return (
        <div className="cs-subpage">
            <div className="cs-subpage-header">
                <button className="cs-back-btn" onClick={onBack}>
                    <ChevronLeft size={20} />
                    <span>{t('common.back', 'Back')}</span>
                </button>
                <h2>{t('account.select_language', 'Select Language')}</h2>
            </div>

            <div className="cs-search-wrapper">
                <Search size={18} className="search-icon" />
                <input 
                    type="text" 
                    placeholder={t('common.search', 'Search...')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {isLoading ? (
                <div className="cs-loading">
                    <Loader2 className="spinner" size={32} />
                </div>
            ) : (
                <div className="cs-list">
                    {filteredLanguages.map(lang => (
                        <button 
                            key={lang.code} 
                            className={`cs-list-item ${currentLanguage === lang.code ? 'active' : ''}`}
                            onClick={() => handleSelect(lang)}
                        >
                            <div className="cs-item-info">
                                <span className="cs-item-name">{lang.name}</span>
                                <span className="cs-item-native">{lang.native_name}</span>
                            </div>
                            {currentLanguage === lang.code && <Check size={18} color="var(--primary)" />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LanguageSelection;

import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../../../context/TranslationContext';
import { ChevronLeft, Search, Check, Loader2, ChevronRight } from 'lucide-react';
import settingsService from '../../../../services/settingsService';
import './CountrySettingsSub.css';

const CurrencySelection = ({ onBack, onSelect }) => {
    const { t } = useTranslation();
    const [searchQuery, setSearchQuery] = useState('');
    const [currencies, setCurrencies] = useState([
        { id: 1, name: 'British Pound', code: 'GBP', symbol: '£' },
        { id: 2, name: 'Euro', code: 'EUR', symbol: '€' },
        { id: 3, name: 'US Dollar', code: 'USD', symbol: '$' },
        { id: 4, name: 'Indian Rupee', code: 'INR', symbol: '₹' },
        { id: 5, name: 'Japanese Yen', code: 'JPY', symbol: '¥' },
    ]);
    const [isSaving, setIsSaving] = useState(false);

    const filteredCurrencies = currencies.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        c.code.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSelect = async (currency) => {
        try {
            setIsSaving(true);
            await settingsService.updatePreferences({ currency_name: currency.name, currency_symbol: currency.symbol });
            onSelect(currency);
            onBack();
        } catch (error) {
            alert('Failed to update currency');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="cs-subpage">
            <div className="cs-subpage-header">
                <button className="cs-back-btn" onClick={onBack}>
                    <ChevronLeft size={20} />
                    <span>{t('common.back', 'Back')}</span>
                </button>
                <h2>{t('account.select_currency', 'Select Currency')}</h2>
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

            <div className="cs-list">
                {filteredCurrencies.map(currency => (
                    <button 
                        key={currency.id} 
                        className="cs-list-item"
                        onClick={() => handleSelect(currency)}
                        disabled={isSaving}
                    >
                        <div className="cs-item-info">
                            <span className="cs-item-code">{currency.code}</span>
                            <span className="cs-item-name">{currency.name} ({currency.symbol})</span>
                        </div>
                        {isSaving ? <Loader2 className="spinner" size={16} /> : <ChevronRight size={18} />}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default CurrencySelection;

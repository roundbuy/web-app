import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import api from '../services/api';

const CountryContext = createContext();

export const useCountry = () => useContext(CountryContext);

const STORAGE_KEY = 'rb_country_pref';

export const COUNTRIES = [
    { code: 'AU', name: 'Australia',      flag: '🇦🇺', currency: 'AUD', symbol: '$',  language: 'en', defaultLang: 'en' },
    { code: 'CA', name: 'Canada',         flag: '🇨🇦', currency: 'CAD', symbol: '$',  language: 'en', defaultLang: 'en' },
    { code: 'EU', name: 'European Union', flag: '🇪🇺', currency: 'EUR', symbol: '€',  language: 'en', defaultLang: 'en' },
    { code: 'IN', name: 'India',          flag: '🇮🇳', currency: 'INR', symbol: '₹',  language: 'en', defaultLang: 'en' },
    { code: 'JP', name: 'Japan',          flag: '🇯🇵', currency: 'JPY', symbol: '¥',  language: 'ja', defaultLang: 'ja' },
    { code: 'SA', name: 'Saudi Arabia / Arabic', flag: '🇸🇦', currency: 'SAR', symbol: '﷼', language: 'ar', defaultLang: 'ar' },
    { code: 'NZ', name: 'New Zealand',    flag: '🇳🇿', currency: 'NZD', symbol: '$',  language: 'en', defaultLang: 'en' },
    { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', currency: 'GBP', symbol: '£',  language: 'en', defaultLang: 'en' },
    { code: 'US', name: 'United States',  flag: '🇺🇸', currency: 'USD', symbol: '$',  language: 'en', defaultLang: 'en' },
];

const DEFAULT_COUNTRY = COUNTRIES.find(c => c.code === 'GB');

export const CountryProvider = ({ children }) => {
    const [selectedCountry, setSelectedCountry] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Load from localStorage on mount
    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                setSelectedCountry(parsed);
            } catch {
                setSelectedCountry(DEFAULT_COUNTRY);
            }
        } else {
            // First visit: show modal after a short delay
            const timer = setTimeout(() => setIsModalOpen(true), 800);
            return () => clearTimeout(timer);
        }
    }, []);

    const selectCountry = useCallback(async (country) => {
        setSelectedCountry(country);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(country));
        setIsModalOpen(false);

        // Persist to backend if user is authenticated
        const token = localStorage.getItem('token');
        if (token) {
            try {
                await api.put('/mobile-app/user/country-preference', {
                    country: country.code,
                    currency: country.currency,
                    language: country.defaultLang,
                });
            } catch (e) {
                // Non-blocking
            }
        }
    }, []);

    const openModal = useCallback(() => setIsModalOpen(true), []);
    const closeModal = useCallback(() => setIsModalOpen(false), []);

    const country = selectedCountry || DEFAULT_COUNTRY;

    return (
        <CountryContext.Provider value={{
            country,
            currency: country.currency,
            currencySymbol: country.symbol,
            flag: country.flag,
            language: country.language,
            isModalOpen,
            openModal,
            closeModal,
            selectCountry,
            countries: COUNTRIES,
        }}>
            {children}
        </CountryContext.Provider>
    );
};

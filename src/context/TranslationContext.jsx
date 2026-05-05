import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';

const TranslationContext = createContext(null);

const STORAGE_KEY = 'googtrans';
const DEFAULT_LANGUAGE = 'en';

// Top languages featured in the selection list
export const SUPPORTED_LANGUAGES = [
    { name: 'English', code: 'en', native_name: 'English' },
    { name: 'Spanish', code: 'es', native_name: 'Español' },
    { name: 'French', code: 'fr', native_name: 'Français' },
    { name: 'German', code: 'de', native_name: 'Deutsch' },
    { name: 'Chinese', code: 'zh-CN', native_name: '中文' },
    { name: 'Hindi', code: 'hi', native_name: 'हिन्दी' },
    { name: 'Arabic', code: 'ar', native_name: 'العربية' },
    { name: 'Russian', code: 'ru', native_name: 'Русский' },
    { name: 'Portuguese', code: 'pt', native_name: 'Português' },
    { name: 'Japanese', code: 'ja', native_name: '日本語' },
    { name: 'Italian', code: 'it', native_name: 'Italiano' },
    { name: 'Korean', code: 'ko', native_name: '한국어' },
    { name: 'Bengali', code: 'bn', native_name: 'বাংলা' },
    { name: 'Turkish', code: 'tr', native_name: 'Türkçe' },
    { name: 'Vietnamese', code: 'vi', native_name: 'Tiếng Việt' },
];

export const TranslationProvider = ({ children }) => {
    const [currentLanguage, setCurrentLanguage] = useState(DEFAULT_LANGUAGE);
    const [translations, setTranslations] = useState({});
    const [isLoading, setIsLoading] = useState(true);

    // Initialize language on app start
    useEffect(() => {
        const savedLanguage = localStorage.getItem(STORAGE_KEY);
        if (savedLanguage) {
            const langCode = savedLanguage.split('/').pop() || DEFAULT_LANGUAGE;
            setCurrentLanguage(langCode);
            
            // Ensure cookie is set for Google Translate to pick up on page load
            document.cookie = `googtrans=${savedLanguage}; path=/;`;
            document.cookie = `googtrans=${savedLanguage}; path=/; domain=.${window.location.hostname};`;
        }
        setIsLoading(false);
    }, []);

    const changeLanguage = (languageCode) => {
        try {
            const googleElement = document.querySelector('.goog-te-combo');
            if (googleElement) {
                googleElement.value = languageCode;
                googleElement.dispatchEvent(new Event('change'));
                
                // Google uses /en/es format in cookie/localstorage
                localStorage.setItem(STORAGE_KEY, `/en/${languageCode}`);
                setCurrentLanguage(languageCode);
                
                // Force a slight refresh of the DOM for some browsers if needed
                // window.location.reload(); 
                return true;
            } else {
                console.warn('Google Translation Element not found yet. Retrying...');
                // Fallback for direct storage set if widget isn't ready
                localStorage.setItem(STORAGE_KEY, `/en/${languageCode}`);
                setCurrentLanguage(languageCode);
                window.location.reload(); 
                return true;
            }
        } catch (error) {
            console.error('Error changing language:', error);
            return false;
        }
    };

    const t = (key, defaultValue = null) => {
        if (!key) return defaultValue || '';
        return translations[key] || defaultValue || key;
    };

    const getAvailableLanguages = async () => {
        return SUPPORTED_LANGUAGES;
    };

    const value = {
        currentLanguage,
        translations,
        isLoading,
        changeLanguage,
        t,
        getAvailableLanguages,
    };

    return (
        <TranslationContext.Provider value={value}>
            {children}
        </TranslationContext.Provider>
    );
};

export const useTranslation = () => {
    const context = useContext(TranslationContext);
    if (!context) {
        throw new Error('useTranslation must be used within a TranslationProvider');
    }
    return context;
};

export default TranslationContext;

import React, { createContext, useContext, useState } from 'react';

const TranslationContext = createContext(null);

export const TranslationProvider = ({ children }) => {
    const [currentLanguage, setCurrentLanguage] = useState('en');

    // A simple translation stub. In a real app, this would use i18n or similar.
    const t = (key, fallback) => {
        // Return the fallback string if provided, otherwise return the key
        return fallback || key;
    };

    const value = {
        currentLanguage,
        setCurrentLanguage,
        t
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

import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const Cookies = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Cookie Policy')} 
            subtitle={t('Understanding how we use cookies to improve your experience.')}
        >
            <div className="info-section">
                <h2>{t('What are Cookies?')}</h2>
                <p className="info-paragraph">
                    {t('Cookies are small text files stored on your device when you visit websites. They help us remember your preferences, keep you logged in, and analyze platform usage.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('How We Use Cookies')}</h2>
                <div className="info-list">
                    <div className="info-list-item">{t('Essential Cookies: Required for basic functionality and security.')}</div>
                    <div className="info-list-item">{t('Preference Cookies: Remember your language and currency settings.')}</div>
                    <div className="info-list-item">{t('Analytical Cookies: Help us understand how the community uses RoundBuy.')}</div>
                </div>
            </div>

            <div className="info-section">
                <h2>{t('Managing Cookies')}</h2>
                <p className="info-paragraph">
                    {t('You can manage or disable cookies through your browser settings or our in-app cookie preference center.')}
                </p>
            </div>
        </InfoLayout>
    );
};

export default Cookies;

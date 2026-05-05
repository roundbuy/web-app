import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const Terms = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Terms & Conditions')} 
            subtitle={t('Please read these terms carefully before using our platform.')}
        >
            <div className="info-section">
                <h2>{t('1. Introduction')}</h2>
                <p className="info-paragraph">
                    {t('Welcome to RoundBuy. By accessing or using our website, mobile application, or any other services provided by RoundBuy Inc., you agree to be bound by these Terms and Conditions and our Privacy Policy.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('2. Use of the Platform')}</h2>
                <p className="info-paragraph">
                    {t('You must be at least 18 years old to use this platform. You are responsible for maintaining the confidentiality of your account and password.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('3. Buying & Selling')}</h2>
                <p className="info-paragraph">
                    {t('RoundBuy facilitates local trade. Sellers are responsible for the accuracy of their listings. Buyers are responsible for inspecting items upon pickup. All transactions are subject to our fee schedule.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('4. Prohibited Items')}</h2>
                <p className="info-paragraph">
                    {t('Users may not list or sell illegal, stolen, or hazardous items. For a full list of prohibited items, please refer to our safety guidelines.')}
                </p>
            </div>
            
            <p style={{ textAlign: 'center', color: '#6b7280', fontSize: '0.9rem', marginTop: '60px' }}>
                {t('account.last_updated', 'Last updated: March 20, 2026')}
            </p>
        </InfoLayout>
    );
};

export default Terms;

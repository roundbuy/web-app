import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const Privacy = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Privacy Policy')} 
            subtitle={t('Your privacy is important to us. Here is how we handle your data.')}
        >
            <div className="info-section">
                <h2>{t('1. Data We Collect')}</h2>
                <p className="info-paragraph">
                    {t('We collect information you provide directly to us, such as when you create an account, list an item, or communicate with other users. This includes your name, email, and imprecise location data used for local search.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('2. How We Use Data')}</h2>
                <p className="info-paragraph">
                    {t('We use your data to facilitate local commerce, improve our platform, and ensure the safety of our community. Your precise location is never shared with other users.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('3. Data Sharing')}</h2>
                <p className="info-paragraph">
                    {t('We do not sell your personal information to third parties. We may share data with service providers who help us operate our platform or as required by law.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('4. Your Rights')}</h2>
                <p className="info-paragraph">
                    {t('You have the right to access, update, or delete your personal information at any time through your account settings. For GDPR/privacy data requests, please use our privacy tools.')}
                </p>
            </div>
            
            <p style={{ textAlign: 'center', color: '#6b7280', fontSize: '0.9rem', marginTop: '60px' }}>
                {t('account.last_updated', 'Last updated: March 20, 2026')}
            </p>
        </InfoLayout>
    );
};

export default Privacy;

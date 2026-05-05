import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const SafetyGuidelines = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Safety Guidelines')} 
            subtitle={t('Ensuring a safe and secure marketplace for our community.')}
        >
            <div className="info-section">
                <h2>{t('1. Meeting In Person')}</h2>
                <div className="info-list">
                    <div className="info-list-item">{t('Always meet in a well-lit, public place.')}</div>
                    <div className="info-list-item">{t('Bring a friend or family member if possible.')}</div>
                    <div className="info-list-item">{t('Tell someone where you are going and what time you expect to be back.')}</div>
                </div>
            </div>

            <div className="info-section">
                <h2>{t('2. In-App Communication')}</h2>
                <p className="info-paragraph">
                    {t('Keep all communications within the RoundBuy app. This helps us protect you and provides a record of the transaction if needed.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('3. Inspect Items')}</h2>
                <p className="info-paragraph">
                    {t('Take your time to inspect the item thoroughly before finalizing the purchase. If anything seems wrong or different from the description, you have the right to decline.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('4. Reporting Issues')}</h2>
                <p className="info-paragraph">
                    {t('If you encounter any suspicious behavior or have an issue with a transaction, please report it immediately through our in-app reporting tools.')}
                </p>
            </div>
        </InfoLayout>
    );
};

export default SafetyGuidelines;

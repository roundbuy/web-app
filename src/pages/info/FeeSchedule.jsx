import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const FeeSchedule = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Fee Schedule')} 
            subtitle={t('Transparent pricing for our community.')}
        >
            <div className="info-section">
                <h2>{t('Simple, Low Fees')}</h2>
                <p className="info-paragraph">
                    {t('RoundBuy is free to use for sellers. We believe in keeping as much value as possible within the community.')}
                </p>
            </div>

            <div className="info-stats-grid">
                <div className="info-stat-card">
                    <span className="info-stat-value">£1.00</span>
                    <span className="info-stat-label">{t('Buyer Service Fee')}</span>
                    <span className="info-stat-sub">{t('Per successful transaction')}</span>
                </div>
                <div className="info-stat-card">
                    <span className="info-stat-value">£0.00</span>
                    <span className="info-stat-label">{t('Seller Fee')}</span>
                    <span className="info-stat-sub">{t('List and sell for free')}</span>
                </div>
            </div>

            <div className="info-section">
                <h2>{t('Why the fee?')}</h2>
                <p className="info-paragraph">
                    {t('The small flat fee paid by the buyer helps us maintain the platform, verify users, and provide secure transaction handling for everyone.')}
                </p>
            </div>
        </InfoLayout>
    );
};

export default FeeSchedule;

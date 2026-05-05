import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const OurPlatform = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Our Platform')} 
            subtitle={t('RoundBuy: Revolutionizing the way you buy and sell in your local neighborhood.')}
        >
            <div className="info-section">
                <h2>{t('A Community First Approach')}</h2>
                <p className="info-paragraph">
                    {t('RoundBuy is more than just a marketplace; it is a platform built to foster local connections. By prioritizing proximity and person-to-person interaction, we aim to rebuild the community of trading.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('Key Features')}</h2>
                <div className="info-stats-grid">
                    <div className="info-stat-card">
                        <span className="info-stat-label">{t('Hyper-Local')}</span>
                        <span className="info-stat-sub">{t('Search within your walking radius')}</span>
                    </div>
                    <div className="info-stat-card">
                        <span className="info-stat-label">{t('Secure Chat')}</span>
                        <span className="info-stat-sub">{t('Communicate safely within the app')}</span>
                    </div>
                    <div className="info-stat-card">
                        <span className="info-stat-label">{t('Safe Schedule')}</span>
                        <span className="info-stat-sub">{t('Coordinate pickups in safe locations')}</span>
                    </div>
                </div>
            </div>
        </InfoLayout>
    );
};

export default OurPlatform;

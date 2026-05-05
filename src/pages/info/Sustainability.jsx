import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const Sustainability = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Sustainability')} 
            subtitle={t('Our commitment to environmental responsibility and waste reduction.')}
        >
            <div className="info-section">
                <h2>{t('Environmental Responsibility')}</h2>
                <p className="info-paragraph">
                    {t('RoundBuy is built on the principle of reducing the carbon footprint of retail by facilitating local, second-hand trade. By encouraging users to buy and sell within walking distance, we significantly reduce the need for packaging and long-distance shipping.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('Waste Reduction')}</h2>
                <p className="info-paragraph">
                    {t('Extending the life of products through second-hand trade is one of the most effective ways to reduce waste. Every item sold on RoundBuy is one less item in a landfill and one less item that needs to be manufactured from scratch.')}
                </p>
                <div className="info-stats-grid">
                    <div className="info-stat-card">
                        <span className="info-stat-value">50k+</span>
                        <span className="info-stat-label">{t('Items Saved')}</span>
                        <span className="info-stat-sub">{t('from landfills this year')}</span>
                    </div>
                    <div className="info-stat-card">
                        <span className="info-stat-value">120t</span>
                        <span className="info-stat-label">{t('CO2 Reduced')}</span>
                        <span className="info-stat-sub">{t('estimated shipping impact')}</span>
                    </div>
                </div>
            </div>
        </InfoLayout>
    );
};

export default Sustainability;

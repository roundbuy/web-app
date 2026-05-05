import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const WalkingDistance = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Walking Distance')} 
            subtitle={t('Why trading locally matters for you and the planet.')}
        >
            <div className="info-section">
                <h2>{t('Local Commerce')}</h2>
                <p className="info-paragraph">
                    {t('RoundBuy is designed to thrive on hyper-local trade. By focusing on transactions within walking distance, we create stronger community bonds and faster, more convenient exchanges.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('1km = 10 Minutes')}</h2>
                <p className="info-paragraph">
                    {t('We believe that most of what you need is right around the corner. A 1km walk typically takes only 10 minutes, making it the perfect radius for a quick pickup or a friendly neighborly sale.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('Sustainable Impact')}</h2>
                <p className="info-paragraph">
                    {t('Trading within walking distance completely eliminates the need for carbon-intensive shipping and excessive packaging. It is the most sustainable way to buy and sell second-hand goods.')}
                </p>
            </div>
        </InfoLayout>
    );
};

export default WalkingDistance;

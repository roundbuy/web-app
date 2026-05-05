import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const Loyalty = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Loyalty Programs')} 
            subtitle={t('Rewarding our community for sustainable choices.')}
        >
            <div className="info-section">
                <h2>{t('Earn While You Trade')}</h2>
                <p className="info-paragraph">
                    {t('RoundBuy rewards users for choosing sustainable, local commerce. Every transaction you complete contributes to your RoundBuy loyalty score.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('Green Rewards')}</h2>
                <p className="info-paragraph">
                    {t('Coming soon: Use your loyalty points to unlock visibility boosts, special badges, and exclusive partner discounts.')}
                </p>
                <div className="info-stats-grid">
                    <div className="info-stat-card">
                        <span className="info-stat-value">10pts</span>
                        <span className="info-stat-label">{t('Per Purchase')}</span>
                    </div>
                    <div className="info-stat-card">
                        <span className="info-stat-value">20pts</span>
                        <span className="info-stat-label">{t('Per Sale')}</span>
                    </div>
                </div>
            </div>
        </InfoLayout>
    );
};

export default Loyalty;

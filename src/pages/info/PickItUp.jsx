import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const PickItUp = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Pick It Up Yourself')} 
            subtitle={t('The fastest, safest, and most sustainable way to trade.')}
        >
            <div className="info-section">
                <h2>{t('What is Pick It Up Yourself?')}</h2>
                <p className="info-paragraph">
                    {t('RoundBuy is a "Pick It Up Yourself" (PIUY) platform. This means that instead of shipping items, buyers and sellers meet in person to complete the transaction. This ensures transparency and builds local trust.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('Benefits of PIUY')}</h2>
                <div className="info-list">
                    <div className="info-list-item">{t('No shipping costs or delays.')}</div>
                    <div className="info-list-item">{t('Inspect the item before you pay.')}</div>
                    <div className="info-list-item">{t('Meet your neighbors and build community.')}</div>
                    <div className="info-list-item">{t('Zero packaging waste.')}</div>
                </div>
            </div>

            <div className="info-section">
                <h2>{t('How to Schedule')}</h2>
                <p className="info-paragraph">
                    {t('Once an offer is accepted, either the buyer or seller can propose a meeting time and place through our secure in-app scheduler. We recommend meeting in a safe, public location nearby.')}
                </p>
            </div>
        </InfoLayout>
    );
};

export default PickItUp;

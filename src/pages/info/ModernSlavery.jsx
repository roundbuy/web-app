import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const ModernSlavery = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Modern Slavery Statement')} 
            subtitle={t('Our commitment to ethical operations and human rights.')}
        >
            <div className="info-section">
                <h2>{t('Our Values')}</h2>
                <p className="info-paragraph">
                    {t('RoundBuy has a zero-tolerance approach to modern slavery and human trafficking. We are committed to acting ethically and with integrity in all our business dealings and relationships.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('Supply Chain')}</h2>
                <p className="info-paragraph">
                    {t('As a digital platform, our direct supply chain is limited. However, we remain vigilant and expect the same high standards from all our contractors, suppliers, and business partners.')}
                </p>
            </div>
        </InfoLayout>
    );
};

export default ModernSlavery;

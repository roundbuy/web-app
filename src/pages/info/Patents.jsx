import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const Patents = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Patents')} 
            subtitle={t('Intellectual property and patented technologies.')}
        >
            <div className="info-section">
                <h2>{t('RoundBuy Technologies')}</h2>
                <p className="info-paragraph">
                    {t('RoundBuy has several pending and granted patents related to our hyper-local trade matching algorithms, imprecise location masking for privacy, and our unique "Pick It Up Yourself" logistics system.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('Notice')}</h2>
                <p className="info-paragraph">
                    {t('The following products are protected by patents in the U.S. and elsewhere. This website is provided to satisfy the virtual patent marking provisions of various jurisdictions.')}
                </p>
            </div>
        </InfoLayout>
    );
};

export default Patents;

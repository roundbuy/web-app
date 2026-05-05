import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const License = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Software License')} 
            subtitle={t('License agreements and third-party software disclosures.')}
        >
            <div className="info-section">
                <h2>{t('RoundBuy Platform License')}</h2>
                <p className="info-paragraph">
                    {t('Copyright (c) 2026 RoundBuy Inc. All rights reserved. The RoundBuy software, including the website and mobile applications, is the property of RoundBuy Inc. and is protected by international copyright laws.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('Open Source Disclosures')}</h2>
                <p className="info-paragraph">
                    {t('Our platform uses several open-source libraries. We acknowledge and thank the contributors of these projects. For a full list of third-party licenses, please visit our GitHub repository or contact our legal team.')}
                </p>
                <div className="info-list">
                    <div className="info-list-item">React & React Native</div>
                    <div className="info-list-item">Node.js</div>
                    <div className="info-list-item">Lucide Icons</div>
                    <div className="info-list-item">Tailwind CSS (if applicable)</div>
                </div>
            </div>
        </InfoLayout>
    );
};

export default License;

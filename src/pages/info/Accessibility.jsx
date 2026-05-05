import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const Accessibility = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Accessibility')} 
            subtitle={t('We are committed to making RoundBuy accessible to everyone.')}
        >
            <div className="info-section">
                <h2>{t('Our Commitment')}</h2>
                <p className="info-paragraph">
                    {t('RoundBuy is committed to providing a platform that is accessible to the widest possible audience, regardless of ability or technology. We aim to comply with all applicable accessibility standards.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('Web Standards')}</h2>
                <p className="info-paragraph">
                    {t('We follow Web Content Accessibility Guidelines (WCAG) to ensure our digital experiences are perceivable, operable, understandable, and robust.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('Feedback')}</h2>
                <p className="info-paragraph">
                    {t('If you encounter any accessibility barriers on our platform, please let us know so we can improve. You can reach us through our contact form or customer support.')}
                </p>
            </div>
        </InfoLayout>
    );
};

export default Accessibility;

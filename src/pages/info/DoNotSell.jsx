import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const DoNotSell = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Do Not Sell My Information')} 
            subtitle={t('Your rights under CCPA and other privacy regulations.')}
        >
            <div className="info-section">
                <h2>{t('Your Right to Opt-Out')}</h2>
                <p className="info-paragraph">
                    {t('RoundBuy does not sell your personal information to third parties in exchange for money. However, under some laws like the California Consumer Privacy Act (CCPA), some sharing of data for advertising purposes may be considered a "sale" or "sharing".')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('How to Opt-Out')}</h2>
                <p className="info-paragraph">
                    {t('If you wish to opt-out of the sharing of your personal information for targeted advertising, please use the toggle below or contact our privacy team.')}
                </p>
                <div style={{ padding: '24px', background: '#f9fafb', borderRadius: '12px', border: '1px solid #ddd', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: '700' }}>{t('Opt-out of data sharing')}</span>
                    <div style={{ width: '50px', height: '26px', background: '#ccc', borderRadius: '13px', position: 'relative' }}>
                        <div style={{ width: '22px', height: '22px', background: '#fff', borderRadius: '50%', position: 'absolute', left: '2px', top: '2px' }}></div>
                    </div>
                </div>
            </div>
        </InfoLayout>
    );
};

export default DoNotSell;

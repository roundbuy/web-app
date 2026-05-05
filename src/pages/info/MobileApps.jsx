import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const MobileApps = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Mobile Apps')} 
            subtitle={t('Take RoundBuy with you wherever you go.')}
        >
            <div className="info-section">
                <h2>{t('Download the App')}</h2>
                <p className="info-paragraph">
                    {t('Get the full RoundBuy experience on your mobile device. List items in seconds, chat on the go, and easily coordinate pickups within your walking distance.')}
                </p>
                <div style={{ display: 'flex', gap: '20px', marginTop: '40px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <a href="#" style={{ display: 'block' }}>
                        <img 
                            src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" 
                            alt="Google Play" 
                            style={{ height: '60px' }}
                        />
                    </a>
                    <a href="#" style={{ display: 'block' }}>
                        <img 
                            src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg" 
                            alt="App Store" 
                            style={{ height: '60px' }}
                        />
                    </a>
                </div>
            </div>

            <div className="info-section">
                <h2>{t('App Features')}</h2>
                <div className="info-list">
                    <div className="info-list-item">{t('Instant push notifications for messages and offers.')}</div>
                    <div className="info-list-item">{t('In-app camera to quickly list your items.')}</div>
                    <div className="info-list-item">{t('Location-based search on a map.')}</div>
                    <div className="info-list-item">{t('Secure wallet for easy transactions.')}</div>
                </div>
            </div>
        </InfoLayout>
    );
};

export default MobileApps;

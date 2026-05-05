import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const Press = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Press')} 
            subtitle={t('Latest news, media resources, and brand assets.')}
        >
            <div className="info-section">
                <h2>{t('Media Inquiries')}</h2>
                <p className="info-paragraph">
                    {t('For all media inquiries, interview requests, or press releases, please contact our press team at press@roundbuy.com.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('Brand Assets')}</h2>
                <p className="info-paragraph">
                    {t('Download our official logos, color palettes, and brand guidelines for use in media publications.')}
                </p>
                <div className="info-list">
                    <div className="info-list-item">{t('RoundBuy Logo Kit (PNG, SVG, EPS)')}</div>
                    <div className="info-list-item">{t('Founder & Team Headshots')}</div>
                    <div className="info-list-item">{t('App Screenshots & Mockups')}</div>
                </div>
            </div>

            <div className="info-section">
                <h2>{t('Recent News')}</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ padding: '20px', borderBottom: '1px solid #f3f4f6' }}>
                        <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>March 15, 2026</span>
                        <h3 style={{ fontSize: '1.25rem', marginTop: '4px' }}>{t('RoundBuy reaches 1 million active users across the UK.')}</h3>
                    </div>
                    <div style={{ padding: '20px', borderBottom: '1px solid #f3f4f6' }}>
                        <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>February 10, 2026</span>
                        <h3 style={{ fontSize: '1.25rem', marginTop: '4px' }}>{t('RoundBuy launches new AI-driven sustainability tracker.')}</h3>
                    </div>
                </div>
            </div>
        </InfoLayout>
    );
};

export default Press;

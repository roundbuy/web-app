import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const AboutUs = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('About Us')} 
            subtitle={t('RoundBuy: A sustainable, community-driven marketplace.')}
        >
            {/* Section 1: Founder & Director */}
            <div className="info-section">
                <h2>{t('Founder & Director')}</h2>
                <div style={{ display: 'flex', gap: '40px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <div style={{ flex: '1', minWidth: '300px' }}>
                        <p className="info-paragraph">
                            {t('Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.')}
                        </p>
                        <p className="info-paragraph">
                            {t('Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.')}
                        </p>
                        <div style={{ marginTop: '30px' }}>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>Edward Bonny</h3>
                            <p style={{ fontStyle: 'italic', fontSize: '1.5rem', color: '#4285F4', fontFamily: 'serif' }}>Edward Bonny</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Section 2: Journey */}
            <div className="info-section">
                <h2>{t('Our Journey')}</h2>
                <p className="info-paragraph">
                    {t('Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.')}
                </p>
                <p className="info-paragraph">
                    {t('Incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis.')}
                </p>
                <div className="info-highlight-box">
                    <p className="info-highlight-text">
                        {t('RoundBuy Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.')}
                    </p>
                </div>
            </div>

            {/* Section 3: Our Mission */}
            <div className="info-section">
                <h2>{t('Our Mission')}</h2>
                <p className="info-paragraph">
                    {t('Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis. Nostrud exercitation ullamco laboris nisi!')}
                </p>
                <div className="info-stats-grid">
                    <div className="info-stat-card">
                        <span className="info-stat-value">100%</span>
                        <span className="info-stat-label">{t('Lorem Ipsum')}</span>
                        <span className="info-stat-sub">{t('Dolores est')}</span>
                    </div>
                    <div className="info-stat-card">
                        <span className="info-stat-value">100%</span>
                        <span className="info-stat-label">{t('Lorem Ipsum')}</span>
                        <span className="info-stat-sub">{t('Dolores est')}</span>
                    </div>
                    <div className="info-stat-card">
                        <span className="info-stat-value">100%</span>
                        <span className="info-stat-label">{t('Lorem Ipsum')}</span>
                        <span className="info-stat-sub">{t('Dolores est')}</span>
                    </div>
                </div>
            </div>

            {/* Section 4: Value Propositions */}
            <div className="info-section">
                <h2>{t('Value Propositions')}</h2>
                <div className="info-list">
                    <div className="info-list-item">{t('Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do Incididunt ut labore et dolore magna aliqua.')}</div>
                    <div className="info-list-item">{t('Lorem ipsum dolor sit amet, consectetur adipiscing elit.')}</div>
                    <div className="info-list-item">{t('Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do Incididunt ut labore et dolore magna aliqua.')}</div>
                    <div className="info-list-item">{t('Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do Incididunt ut labore.')}</div>
                </div>
            </div>
            
            <p style={{ textAlign: 'center', color: '#6b7280', fontSize: '0.9rem', marginTop: '60px' }}>
                {t('account.copyright', '© 2020-2026 RoundBuy Inc ®')}
            </p>
        </InfoLayout>
    );
};

export default AboutUs;

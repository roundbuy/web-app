import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const GreenVision = () => {
    const { t } = useTranslation();

    const categories = [
        {
            title: t('Used goods'),
            items: [t('Lorem ipsum dolores'), t('Lorem ipsum dolores'), t('Lorem ipsum dolores')],
            content: t('Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do. Incididunt ut labore et dolore magna aliqua.')
        },
        {
            title: t('Get yourself'),
            items: [t('Lorem ipsum dolores'), t('Lorem ipsum dolores'), t('Lorem ipsum dolores')],
            content: t('Ut enim ad minim veniam, quis. Nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.')
        },
        {
            title: t('Shop around you'),
            items: [t('Lorem ipsum dolores'), t('Lorem ipsum dolores'), t('Lorem ipsum dolores')],
            content: t('Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu. Nulla pariatur.')
        }
    ];

    return (
        <InfoLayout 
            title={t('Green Future')} 
            subtitle={t('Our vision for a more sustainable future through local commerce.')}
            footerTitle={t('RoundBuy Lorem ipsum dolores lorem ipsum dolores est lorem ipsum est')}
        >
            <div className="info-section">
                <p className="info-paragraph" style={{ textAlign: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
                    {t('RoundBuy Lorem ipsum dolores lorem ipsum dolores est lorem ipsum est')}
                </p>
            </div>

            <div className="info-stats-grid">
                {categories.map((cat, idx) => (
                    <div key={idx} className="info-stat-card" style={{ background: '#f1f8e9' }}>
                        <h3 style={{ fontSize: '1.5rem', color: '#2E7D32', marginBottom: '16px' }}>{cat.title}</h3>
                        <p style={{ fontSize: '1rem', color: '#374151', lineHeight: '1.6', marginBottom: '20px' }}>{cat.content}</p>
                        <div style={{ textAlign: 'left' }}>
                            {cat.items.map((item, iIdx) => (
                                <div key={iIdx} className="info-list-item" style={{ fontSize: '0.9rem' }}>{item}</div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </InfoLayout>
    );
};

export default GreenVision;

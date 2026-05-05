import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const PolicyUpdates = () => {
    const { t } = useTranslation();

    return (
        <InfoLayout 
            title={t('Policy Updates')} 
            subtitle={t('Stay informed about changes to our terms and privacy policies.')}
        >
            <div className="info-section">
                <h2>{t('Recent Changes')}</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ padding: '24px', background: '#f9fafb', borderRadius: '12px', border: '1px solid #f3f4f6' }}>
                        <span style={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: 'bold' }}>March 20, 2026</span>
                        <h3 style={{ fontSize: '1.25rem', marginTop: '4px', color: '#111827' }}>Update to Fee Schedule</h3>
                        <p className="info-paragraph" style={{ fontSize: '1rem', marginTop: '12px', marginBottom: 0 }}>
                            We have clarified the Buyer Service Fee of £1.00 for all successful transactions to support platform maintenance.
                        </p>
                    </div>
                    <div style={{ padding: '24px', background: '#f9fafb', borderRadius: '12px', border: '1px solid #f3f4f6' }}>
                        <span style={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: 'bold' }}>January 15, 2026</span>
                        <h3 style={{ fontSize: '1.25rem', marginTop: '4px', color: '#111827' }}>Privacy Policy Refresh</h3>
                        <p className="info-paragraph" style={{ fontSize: '1rem', marginTop: '12px', marginBottom: 0 }}>
                            Updated our privacy policy to better describe our hyper-local search functionality and data retention practices.
                        </p>
                    </div>
                </div>
            </div>
        </InfoLayout>
    );
};

export default PolicyUpdates;

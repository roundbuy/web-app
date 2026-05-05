import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const ContactUs = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    return (
        <InfoLayout 
            title={t('Contact Us')} 
            subtitle={t('Get in touch with our team for support, partnerships, or general inquiries.')}
        >
            <div className="info-section">
                <h2>{t('Customer Support')}</h2>
                <p className="info-paragraph">
                    {t('For all support related inquiries, please use our dedicated customer support center.')}
                </p>
                <button 
                    className="btn-primary" 
                    style={{ padding: '12px 24px', borderRadius: '8px', background: '#111827', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}
                    onClick={() => navigate('/account/support')}
                >
                    {t('Go to Support Center')}
                </button>
            </div>

            <div className="info-section">
                <h2>{t('Partnerships')}</h2>
                <p className="info-paragraph">
                    {t('Interested in partnering with RoundBuy? Send us an email at partnerships@roundbuy.com.')}
                </p>
            </div>

            <div className="info-section">
                <h2>{t('Locations')}</h2>
                <p className="info-paragraph">
                    {t('RoundBuy Inc. operates globally from our headquarters in London, UK.')}
                </p>
                <div style={{ padding: '20px', background: '#f9fafb', borderRadius: '12px', color: '#111827', fontWeight: '600' }}>
                    RoundBuy Inc.<br/>
                    123 Green Street<br/>
                    London, EC2A 4NE<br/>
                    United Kingdom
                </div>
            </div>
        </InfoLayout>
    );
};

export default ContactUs;

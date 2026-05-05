import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import InfoLayout from './InfoLayout';

const HowItWorks = () => {
    const { t } = useTranslation();

    const categories = [
        {
            title: t('Shop around you'),
            steps: [
                { title: t('1. Set location'), text: t('Get RoundBuy app for free! Register, and set your imprecise location. This is your centre-point, you buy & sell from here.') },
                { title: t('2. Search & Offer'), text: t("Perform a search, to see what's available in walking distance. View the search results, either in the product gallery, or, on the map.") },
                { title: t('3. Pick It Up Yourself'), text: t("Great find! Schedule an exchange at sellers imprecise location. Walk or cycle, and inspect. If it's good, buy it! Enjoy the bargain!") }
            ]
        },
        {
            title: t('Sell'),
            steps: [
                { title: t('1. List your item'), text: t('Just a few clicks, and you are done! Take few photos, give a title & description, and choose filters, publish! Second-hand is useful!') },
                { title: t('2. Offer & Sell'), text: t('Chat, and get an offer accepted. Sell it, but no need to pack and ship! Buyer charged £1.00 for the buy. Seller pays nothing!') },
                { title: t('3. Exchange & Cash day'), text: t('Forget waiting, walk there! Schedule a meeting, and Pick It Up Yourself, from walking distance! Seller is paid, as Buyer confirms!') }
            ]
        },
        {
            title: t('Buy'),
            steps: [
                { title: t('1. Discover'), text: t('Just a few clicks, and you are done! See the photos, read the descriptions, and details. Ask questions, and negotiate in the chat.') },
                { title: t('2. Offer & Buy'), text: t('Chat, and get an offer accepted. Buy it, and we hold the cash until all confirmed! Buyer charged £1.00 for the buy. Seller pays nothing!') },
                { title: t('3. Exchange & Cash day'), text: t('Forget waiting, walk there! Schedule a meeting, and Pick It Up Yourself, from walking distance! Seller is paid, as Buyer confirms!') }
            ]
        }
    ];

    return (
        <InfoLayout 
            title={t('How it Works')} 
            subtitle={t('Follow these simple steps to start buying and selling in your neighborhood.')}
            footerTitle={t('RoundBuy Lorem ipsum dolores lorem ipsum dolores est lorem ipsum est')}
        >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px' }}>
                {categories.map((cat, idx) => (
                    <div key={idx} className="info-section">
                        <h2>{cat.title}</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            {cat.steps.map((step, sIdx) => (
                                <div key={sIdx} style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                    <h3 style={{ fontSize: '1.2rem', marginBottom: '8px', color: '#2E7D32' }}>{step.title}</h3>
                                    <p className="info-paragraph" style={{ fontSize: '1rem', marginBottom: 0 }}>{step.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </InfoLayout>
    );
};

export default HowItWorks;

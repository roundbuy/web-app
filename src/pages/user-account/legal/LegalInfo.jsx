import React from 'react';
import { useTranslation } from '../../../context/TranslationContext';
import { ChevronRight } from 'lucide-react';
import './Legal.css';

const LegalInfo = () => {
    const { t } = useTranslation();

    const sections = [
        {
            title: t('legal.policy_updates', 'Policy updates'),
            links: [
                { title: t('legal.view_updates', 'View Policy Updates'), type: 'policy_updates' }
            ]
        },
        {
            title: t('legal.all_agreements', 'All User Agreements'),
            links: [
                { title: t('legal.terms', 'Terms & Conditions'), type: 'terms' },
                { title: t('legal.privacy', 'Privacy Policy'), type: 'privacy' },
                { title: t('legal.cookies', 'Cookies Policy'), type: 'cookies' },
                { title: t('legal.prohibited', 'Prohibited & Restricted Items Policy'), type: 'prohibited_items' },
                { title: t('legal.seller_terms', 'Seller Business Terms'), type: 'seller_terms' },
                { title: t('legal.content_moderation', 'Content & Moderation Policy'), type: 'content_moderation' },
                { title: t('legal.subscriptions', 'Subscriptions & Billing Policy'), type: 'subscriptions' },
                { title: t('legal.referral', 'Referral & Credits Policy'), type: 'referral' },
                { title: t('legal.eula', 'End User License Agreement (EULA)'), type: 'license' },
                { title: t('legal.register_record', 'Register and Record Statement'), type: 'register_record' },
            ]
        },
        {
            title: t('legal.ip_rights', 'IP Rights'),
            links: [
                { title: t('legal.ip_notice', 'Intellectual Property & Notice Policy'), type: 'ip_notice' },
                { title: t('legal.ip_register', 'Intellectual Property Register & Rights Management Statement'), type: 'ip_register' },
            ]
        },
        {
            title: t('legal.patents', 'Patents'),
            links: [
                { title: t('legal.patents_desc', 'RoundBuy patents and pending patents'), type: 'patents' }
            ]
        },
        {
            title: t('legal.additional', 'Additional information'),
            links: [
                { title: t('legal.infringement', 'Infrigement Report Policy'), type: 'infringement' }
            ]
        }
    ];

    const handleLinkClick = (type) => {
        console.log('Open legal document:', type);
        alert(`Open legal document: ${type}`);
    };

    return (
        <div className="legal-container">
            <h3 className="legal-main-title">{t('legal.agreements_title', 'Legal Agreements for RoundBuy service')}</h3>

            <div className="legal-sections">
                {sections.map((section, idx) => (
                    <div key={idx} className="legal-section">
                        <h4 className="legal-section-title">{section.title}</h4>
                        <div className="legal-links">
                            {section.links.map((link, lIdx) => (
                                <button 
                                    key={lIdx} 
                                    className="legal-link-btn"
                                    onClick={() => handleLinkClick(link.type)}
                                >
                                    <span>{link.title}</span>
                                    <ChevronRight size={18} color="#9ca3af" />
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <p className="legal-footer-desc">
                {t('legal.footer_desc', 'These legal agreements and notices provide terms and conditions related to specific RoundBuy services.')}
            </p>

            <p className="legal-copyright">{t('account.copyright', '© 2020-2026 RoundBuy Inc ®')}</p>
        </div>
    );
};

export default LegalInfo;

import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../../../context/TranslationContext';
import { ChevronLeft, Shield, Info, ExternalLink } from 'lucide-react';
import './PrivacySubPages.css';

const ATTTrackingSettings = ({ onBack }) => {
    const { t } = useTranslation();
    const [trackingEnabled, setTrackingEnabled] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem('att_tracking_enabled');
        if (saved !== null) {
            setTrackingEnabled(JSON.parse(saved));
        }
    }, []);

    const handleSave = () => {
        localStorage.setItem('att_tracking_enabled', JSON.stringify(trackingEnabled));
        alert(t('account.settings_saved', 'Your tracking preferences have been saved.'));
        onBack();
    };

    return (
        <div className="privacy-subpage">
            <div className="subpage-header">
                <button className="back-btn" onClick={onBack}>
                    <ChevronLeft size={20} />
                    <span>{t('common.back', 'Back')}</span>
                </button>
                <h2>{t('account.att_tracking', 'ATT Tracking Settings')}</h2>
            </div>

            <div className="subpage-content">
                <div className="pi-info-box alert-box">
                    <Shield size={24} className="info-icon" />
                    <div>
                        <h3>{t('account.patents_pending', 'Patents Pending')}</h3>
                        <p>{t('account.patent_info', 'For more information about our tracking technologies and patents, click here.')}</p>
                    </div>
                </div>

                <div className="tracking-description">
                    <p>{t('account.tracking_desc', 'We would like your permission to track you across apps and websites owned by other companies for the following purposes:')}</p>
                </div>

                <div className="tracking-option-card">
                    <div className="option-header">
                        <div className="option-title-group">
                            <h3>{t('account.general_tracking', 'General Tracking')}</h3>
                            <p>{t('account.general_tracking_desc', "Allow RoundBuy to track your activity across other companies' apps and websites for personalized experience.")}</p>
                        </div>
                        <label className="switch">
                            <input 
                                type="checkbox" 
                                checked={trackingEnabled}
                                onChange={(e) => setTrackingEnabled(e.target.checked)}
                            />
                            <span className="slider round"></span>
                        </label>
                    </div>
                </div>

                <div className="privacy-links">
                    <button className="text-link">
                        <span>{t('account.view_privacy_policy', 'View Privacy Policy')}</span>
                        <ExternalLink size={14} />
                    </button>
                </div>
            </div>

            <div className="subpage-footer">
                <button className="btn-primary-wide" onClick={handleSave}>
                    {t('account.save_choices', 'Save my Choices')}
                </button>
            </div>
        </div>
    );
};

export default ATTTrackingSettings;

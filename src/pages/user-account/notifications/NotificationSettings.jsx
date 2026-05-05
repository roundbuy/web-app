import React, { useState } from 'react';
import { useTranslation } from '../../../context/TranslationContext';
import { Info, Loader2, Save, HelpCircle } from 'lucide-react';
import './NotificationSettings.css';

const NotificationSettings = () => {
    const { t } = useTranslation();
    const [isSaving, setIsSaving] = useState(false);
    
    const [settings, setSettings] = useState({
        inApp: true,
        actionMessages: true,
        marketing: false,
        email: true,
        push: true,
        search: false,
        fastAds: false,
        targeted: false
    });

    const handleToggle = (key) => {
        if (key === 'inApp' || key === 'actionMessages') return; // Always on
        setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleSaveChoices = () => {
        setIsSaving(true);
        // Simulate API call to save preferences
        setTimeout(() => {
            setIsSaving(false);
            // In a real app, we'd call a userService method here
        }, 1000);
    };

    const SettingItem = ({ id, title, desc, checked, alwaysOn }) => (
        <div className="ns-setting-item">
            <div className="ns-setting-header">
                <span className="ns-setting-title">{title}</span>
                {alwaysOn ? (
                    <div className="ns-badge-always-on">{t('Always On')}</div>
                ) : (
                    <label className="ns-toggle-wrapper">
                        <input 
                            type="checkbox" 
                            className="ns-toggle-input" 
                            checked={checked}
                            onChange={() => handleToggle(id)}
                        />
                        <div className="ns-toggle-slider"></div>
                    </label>
                )}
            </div>
            <p className="ns-setting-desc">{desc}</p>
        </div>
    );

    return (
        <div className="notification-settings-new">
            <div className="ns-branding">
                <div className="ns-logo-circle">
                    <img src="/logo-small.png" alt="RoundBuy" />
                </div>
                <h3>{t('RoundBuy')}</h3>
            </div>

            <h2 className="ns-main-title">{t('Notifications settings')}</h2>
            <p className="ns-subtitle">
                {t('We would like your permission to use your data for the following purposes:')}
            </p>

            <div className="ns-settings-list">
                <SettingItem 
                    id="inApp"
                    title={t('In-app Notifications')}
                    desc={t('This is on by default and cannot be switched off. It includes alerts, updates, changes and new features in the app as per user.')}
                    alwaysOn
                />
                
                <SettingItem 
                    id="actionMessages"
                    title={t('Action messages')}
                    desc={t('This is on by default and cannot be switched off. It includes enquiry, offer details, meeting, deal and feedback messages.')}
                    alwaysOn
                />

                <SettingItem 
                    id="marketing"
                    title={t('Marketing notifications')}
                    desc={t('Set this on if you wish to receive recommendations, offers, promos and news.')}
                    checked={settings.marketing}
                />

                <SettingItem 
                    id="email"
                    title={t('Email Notifications')}
                    desc={t('Set this on if you wish to receive email notifications.')}
                    checked={settings.email}
                />

                <SettingItem 
                    id="push"
                    title={t('Push Notifications')}
                    desc={t('Set this on if you wish to receive notifications of alerts, reminders, updates, changes and new features and similar, even when the app is closed.')}
                    checked={settings.push}
                />

                <SettingItem 
                    id="search"
                    title={t('Search Notifications')}
                    desc={t('Set this on if you wish to receive notifications for predefined search notifications.')}
                    checked={settings.search}
                />

                <SettingItem 
                    id="fastAds"
                    title={t('Fast Ads')}
                    desc={t('Set this on if you wish to send and receive fast ads. Please note, this is only possible if it is on.')}
                    checked={settings.fastAds}
                />

                <SettingItem 
                    id="targeted"
                    title={t('Targeted Ads')}
                    desc={t('Set this on if you wish to send and receive fast ads. Please note, this is only possible if it is on.')}
                    checked={settings.targeted}
                />

                <div className="ns-tour-restart-section">
                    <div className="ns-tour-header">
                        <h4>{t('App Guided Tours')}</h4>
                        <p>{t('Reset the guided tours to see them again on your next visit to the search page.')}</p>
                    </div>
                    <button 
                        className="ns-restart-tour-btn"
                        onClick={() => {
                            localStorage.removeItem('searchPageTourCompleted');
                            alert(t('Search page tour has been reset. It will appear next time you visit the search page.'));
                        }}
                    >
                        <HelpCircle size={18} />
                        {t('Restart Search Tour')}
                    </button>
                </div>
            </div>

            <div className="ns-info-footer">
                <div className="ns-info-box">
                    <Info size={18} />
                    <p>{t('Marketing notifications include push notifications, in-app messages, and emails about our latest offers and recommendations.')} <a href="/partners" className="ns-link">{t('View all Partners...')}</a></p>
                </div>

                <button 
                    className="ns-save-btn" 
                    onClick={handleSaveChoices}
                    disabled={isSaving}
                >
                    {isSaving ? (
                        <><Loader2 className="nc-spinner" size={20} /> {t('Saving...')}</>
                    ) : (
                        t('Save my Choices')
                    )}
                </button>
            </div>
        </div>
    );
};

export default NotificationSettings;

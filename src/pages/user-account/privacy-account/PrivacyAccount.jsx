import React, { useState } from 'react';
import { useTranslation } from '../../../context/TranslationContext';
import { ChevronRight } from 'lucide-react';
import './PrivacyAccount.css';

// Sub-pages
import ATTTrackingSettings from './sub-pages/ATTTrackingSettings';
import DataRequestForm from './sub-pages/DataRequestForm';

const PrivacyAccount = () => {
    const { t } = useTranslation();
    const [currentView, setCurrentView] = useState('menu'); // menu, att, request
    const [activeRequest, setActiveRequest] = useState(null);

    const topSectionItems = [
        { id: 1, title: t('account.privacy_policy', 'Privacy policy'), type: 'link', url: '/privacy' },
        { id: 2, title: t('account.att_tracking', 'ATT tracking preferences'), type: 'view', view: 'att' },
        { id: 3, title: t('account.cookies', 'Cookies preferences'), type: 'link', url: '/cookies' },
        { id: 4, title: t('account.request_deletion', 'Request deletion of user data'), type: 'request', requestType: 'deletion' },
        { id: 5, title: t('account.download_data', 'Download personal data'), type: 'request', requestType: 'download' },
    ];

    const bottomSectionItems = [
        { id: 6, title: t('account.delete_data', 'Delete personal data'), type: 'request', requestType: 'delete_data' },
        { id: 7, title: t('account.delete_account', 'Delete Account'), type: 'request', requestType: 'delete_account', isDanger: true },
    ];

    const handleMenuPress = (item) => {
        if (item.type === 'view') {
            setCurrentView(item.view);
        } else if (item.type === 'request') {
            setActiveRequest({ type: item.requestType, title: item.title });
            setCurrentView('request');
        } else {
            console.log('Navigate to:', item.url);
            alert(`Navigate to: ${item.title}`);
        }
    };

    const renderMenuSection = (items) => (
        <div className="pa-menu-section">
            {items.map((item) => (
                <button
                    key={item.id}
                    className={`pa-menu-item ${item.isDanger ? 'pa-item-danger' : ''}`}
                    onClick={() => handleMenuPress(item)}
                >
                    <span className="pa-item-title">{item.title}</span>
                    <ChevronRight size={20} className="pa-item-icon" />
                </button>
            ))}
        </div>
    );

    if (currentView === 'att') {
        return <ATTTrackingSettings onBack={() => setCurrentView('menu')} />;
    }

    if (currentView === 'request' && activeRequest) {
        return (
            <DataRequestForm 
                requestType={activeRequest.type} 
                title={activeRequest.title} 
                onBack={() => setCurrentView('menu')} 
            />
        );
    }

    return (
        <div className="privacy-account-container">
            <h3 className="pa-section-heading">{t('account.data_privacy', 'Data & Privacy')}</h3>
            {renderMenuSection(topSectionItems)}
            
            <h3 className="pa-section-heading pa-heading-danger">{t('account.danger_zone', 'Danger Zone')}</h3>
            {renderMenuSection(bottomSectionItems)}
        </div>
    );
};

export default PrivacyAccount;

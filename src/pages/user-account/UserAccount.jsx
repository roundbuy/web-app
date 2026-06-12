import React from 'react';
import { useNavigate, useLocation, Routes, Route } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../context/TranslationContext';
import { 
    User as UserIcon, Shield, Lock, CreditCard, Wallet as WalletIcon, HelpCircle, Globe, 
    Bell, Flag, FileText, LogOut, Camera, ChevronLeft, ChevronRight, Landmark
} from 'lucide-react';
import './UserAccount.css';

import UnifiedSidebar from '../../components/layout/UnifiedSidebar';

// Sub-Pages Modules
import PersonalInformation from './personal-information/PersonalInformation';
import PrivacyAccount from './privacy-account/PrivacyAccount';
import LoginSecurity from './login-security/LoginSecurity';
import BillingPayments from './billing-payments/BillingPayments';
import Wallet from './wallet/Wallet';
import CustomerSupport from './customer-support/CustomerSupport';
import ContactSupport from './customer-support/ContactSupport';
import CountrySettings from './country-settings/CountrySettings';
import NotificationSettings from './notifications/NotificationSettings';
import LegalInfo from './legal/LegalInfo';
import MeasurementSettings from './personal-information/MeasurementSettings';
import PrivacyPermissions from './privacy-account/PrivacyPermissions';
import RequestDataForm from './privacy-account/RequestDataForm';
import AccessRightsConfirmation from './privacy-account/AccessRightsConfirmation';
import KYCVerification from './kyc/KYCVerification';

// A placeholder for sub-pages until we build them
const SettingsPlaceholder = ({ title, icon: Icon }) => (
    <div className="settings-placeholder">
        {Icon && <Icon size={48} color="#ccc" className="placeholder-icon" />}
        <h2>{title}</h2>
        <p>This settings module is currently under development.</p>
    </div>
);

const UserAccount = () => {
    const { user, logout } = useAuth();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();
    const [supportSidebar, setSupportSidebar] = React.useState(null);

    const userData = {
        name: user?.full_name || user?.name || 'User',
        username: user?.username || user?.email?.split('@')[0] || 'user',
        memberId: user?.id?.toString() || 'N/A',
        appVersion: 'Version 1.7',
        profileImage: user?.profile_image || null,
        language: 'ENG'
    };

    // Determine the active tab from the URL
    const pathParts = location.pathname.split('/');
    const currentTabId = pathParts[pathParts.length - 1] || null;

    const allItems = [
        { id: 'personal-info', title: t('account.personal_info', 'Personal information'), icon: UserIcon },
        { id: 'privacy', title: t('account.privacy', 'Privacy & Account'), icon: Shield },
        { id: 'security', title: t('account.login_security', 'Login & security'), icon: Lock },
        { id: 'billing', title: t('account.billing', 'Billing & payments'), icon: CreditCard },
        { id: 'kyc', title: 'KYC Verification', icon: Shield },
        { id: 'kyb', title: 'KYB Verification', icon: Landmark },
        { id: 'wallet', title: t('account.wallet', 'My Wallet'), icon: WalletIcon },
        { id: 'support', title: t('account.support', 'Customer support'), icon: HelpCircle },
        { id: 'country', title: t('account.country_settings', 'Country settings'), icon: Globe },
        { id: 'notifications', title: t('profile.notifications', 'Notifications'), icon: Bell },
        { id: 'measurement', title: t('account.measurement', 'Measurement Settings'), icon: Globe },
        { id: 'permissions', title: t('account.permissions', 'Privacy & Permissions'), icon: Shield },
        { id: 'report', title: t('account.report_content', 'Report content'), icon: Flag },
        { id: 'legal', title: t('account.legal_info', 'Legal info'), icon: FileText },
    ];

    const activeItem = allItems.find(item => item.id === currentTabId);

    if (!user) {
        return (
            <div className="container dashboard-container auth-prompt">
                <h2>Please log in to view your account details</h2>
                <button className="btn-primary" onClick={() => navigate('/login')}>Log In</button>
            </div>
        );
    }

    return (
        <div className="settings-page-wrapper">
            <div className="settings-layout container">

                {/* Left Sidebar */}
                <UnifiedSidebar 
                    currentTabId={currentTabId} 
                    customContent={currentTabId === 'support' ? supportSidebar : null}
                />

                {/* Right Content Area */}
                <div className="settings-content-area">
                    <div className="settings-content-header">
                        <button className="mobile-back-btn" onClick={() => navigate('/account')}>
                            <ChevronLeft size={24} color="#111827" />
                            <span>Back</span>
                        </button>
                        <h2>{activeItem?.title || 'User Account'}</h2>
                    </div>
                    <div className="settings-content-body">
                        <Routes>
                            <Route index element={
                                <div className="desktop-placeholder">
                                    <UserIcon size={48} color="#ccc" />
                                    <h2>Select an item</h2>
                                    <p>Select an item from the sidebar to view details.</p>
                                </div>
                            } />
                            <Route path="personal-info" element={<PersonalInformation />} />
                            <Route path="privacy" element={<PrivacyAccount />} />
                            <Route path="security" element={<LoginSecurity />} />
                            <Route path="billing" element={<BillingPayments />} />
                            <Route path="kyc" element={<KYCVerification />} />
                            <Route path="kyb" element={<KYCVerification />} /> {/* Reusing KYC for now as placeholder for KYB */}
                            <Route path="wallet" element={<Wallet />} />
                            <Route path="support" element={<CustomerSupport setSidebar={setSupportSidebar} />} />
                            <Route path="country" element={<CountrySettings />} />
                            <Route path="notifications" element={<NotificationSettings />} />
                            <Route path="measurement" element={<MeasurementSettings />} />
                            <Route path="permissions" element={<PrivacyPermissions />} />
                            <Route path="request-data" element={<RequestDataForm />} />
                            <Route path="access-rights-confirmation" element={<AccessRightsConfirmation />} />
                            <Route path="report" element={<ContactSupport onBack={() => navigate('/account/support')} initialTopic="Report content" />} />
                            <Route path="legal" element={<LegalInfo />} />
                            <Route path="*" element={<SettingsPlaceholder title={activeItem?.title} icon={activeItem?.icon} />} />
                        </Routes>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default UserAccount;

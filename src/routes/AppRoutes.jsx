import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Layouts
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';

// Pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import CookiesConsent from '../pages/onboarding/CookiesConsent';
import CookieSettings from '../pages/onboarding/CookieSettings';
import Welcome from '../pages/onboarding/Welcome';
import Landing from '../pages/onboarding/Landing';
import LaunchOnboarding from '../pages/onboarding/LaunchOnboarding';
import AllMemberships from '../pages/onboarding/AllMemberships';
import MembershipPayment from '../pages/onboarding/MembershipPayment';
import PasswordGuidelines from '../pages/auth/PasswordGuidelines';
import EmailVerification from '../pages/auth/EmailVerification';
import AccountVerified from '../pages/auth/AccountVerified';
import Home from '../pages/home/Home';
import ProductDetails from '../pages/product/ProductDetails';
import UserAccount from '../pages/user-account/UserAccount';
import UserSettings from '../pages/user-settings/UserSettings';
import SettingsMenu from '../pages/user-account/SettingsMenu';
import EnquiryProcess from '../pages/chat/EnquiryProcess';
import ActionCenterMenu from '../pages/action-center/ActionCenterMenu';
import SingleItemAction from '../pages/action-center/SingleItemAction';
import CheckoutDelivery from '../pages/checkout/CheckoutDelivery';
import CheckoutSuccess from '../pages/checkout/CheckoutSuccess';
import SchedulePickup from '../pages/action-center/SchedulePickup';
import DealConfirmation from '../pages/action-center/DealConfirmation';

// Advertisement Pages
import AddProduct from '../pages/advertisements/AddProduct';
import PublishAd from '../pages/advertisements/PublishAd';

// Info Pages
import AboutUs from '../pages/info/AboutUs';
import GreenFuture from '../pages/info/GreenFuture';
import Sustainability from '../pages/info/Sustainability';
import Accessibility from '../pages/info/Accessibility';
import Press from '../pages/info/Press';
import HowItWorks from '../pages/info/HowItWorks';
import WalkingDistance from '../pages/info/WalkingDistance';
import PickItUp from '../pages/info/PickItUp';
import Loyalty from '../pages/info/Loyalty';
import FeeSchedule from '../pages/info/FeeSchedule';
import ContactUs from '../pages/info/ContactUs';
import CustomerSupport from '../pages/info/CustomerSupport';
import SafetyGuidelines from '../pages/info/SafetyGuidelines';
import OurPlatform from '../pages/info/OurPlatform';
import MobileApps from '../pages/info/MobileApps';
import Terms from '../pages/info/Terms';
import Privacy from '../pages/info/Privacy';
import Cookies from '../pages/info/Cookies';
import License from '../pages/info/License';
import Patents from '../pages/info/Patents';
import DoNotSell from '../pages/info/DoNotSell';
import ModernSlavery from '../pages/info/ModernSlavery';
import PolicyUpdates from '../pages/info/PolicyUpdates';
import ItemInfo from '../pages/info/ItemInfo';
import SocialClubs from '../pages/social-clubs/SocialClubs';
import EventRoom from '../pages/social-clubs/EventRoom';
import Trending from '../pages/trending/Trending';
import TrendingGallery from '../pages/trending/TrendingGallery';
import KYCVerification from '../pages/user-account/kyc/KYCVerification';
import PostagePage from '../pages/postage/PostagePage';
import BillingPayments from '../pages/user-account/billing-payments/BillingPayments';
import ProductDirections from '../pages/product/ProductDirections';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
    const { isAuthenticated } = useAuth();
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    return children;
};

// Placeholder components
const Dashboard = () => <div><h1>User Dashboard</h1></div>;

const AppRoutes = () => {
    return (
        <Routes>
            {/* Public Pages with Auth Layout */}
            <Route path="/login" element={
                <AuthLayout>
                    <Login />
                </AuthLayout>
            } />
            <Route path="/register" element={
                <AuthLayout>
                    <Register />
                </AuthLayout>
            } />
            <Route path="/password-guidelines" element={
                <AuthLayout>
                    <PasswordGuidelines />
                </AuthLayout>
            } />
            <Route path="/verify-email" element={
                <AuthLayout>
                    <EmailVerification />
                </AuthLayout>
            } />
            <Route path="/account-verified" element={
                <AuthLayout>
                    <AccountVerified />
                </AuthLayout>
            } />
            <Route path="/memberships" element={
                <AuthLayout>
                    <AllMemberships />
                </AuthLayout>
            } />
            <Route path="/membership-payment" element={
                <AuthLayout>
                    <MembershipPayment />
                </AuthLayout>
            } />
            <Route path="/onboarding" element={<LaunchOnboarding />} />

            {/* Onboarding Pages (can use simplified layouts or none) */}
            <Route path="/cookies" element={<CookiesConsent />} />
            <Route path="/cookies/settings" element={<CookieSettings />} />
            <Route path="/welcome" element={<Welcome />} />

            {/* New Independent Landing Page */}
            <Route path="/" element={<Landing />} />

            {/* Main App Routes with Main Layout */}
            <Route path="/search" element={
                <MainLayout>
                    <Home />
                </MainLayout>
            } />
            <Route path="/search/:categoryName/:subcategoryName?" element={
                <MainLayout>
                    <Home />
                </MainLayout>
            } />


            <Route path="/product/:id" element={
                <MainLayout>
                    <ProductDetails />
                </MainLayout>
            } />

            <Route path="/product/:id/directions" element={
                <MainLayout>
                    <ProductDirections />
                </MainLayout>
            } />

            <Route path="/chat/:id" element={
                <ProtectedRoute>
                    <MainLayout>
                        <EnquiryProcess />
                    </MainLayout>
                </ProtectedRoute>
            } />

            {/* Protected Routes */}
            <Route path="/add-product" element={
                <ProtectedRoute>
                    <MainLayout>
                        <AddProduct />
                    </MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/edit-product/:id" element={
                <ProtectedRoute>
                    <MainLayout>
                        <AddProduct />
                    </MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/edit-ad/:id" element={
                <ProtectedRoute>
                    <MainLayout>
                        <AddProduct />
                    </MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/publish-ad/:id" element={
                <ProtectedRoute>
                    <MainLayout>
                        <PublishAd />
                    </MainLayout>
                </ProtectedRoute>
            } />

            <Route path="/member/*" element={
                <ProtectedRoute>
                    <MainLayout>
                        <Dashboard />
                    </MainLayout>
                </ProtectedRoute>
            } />

            {/* User Account & Settings - Unified Menu Base Routes */}
            <Route path="/account" element={
                <ProtectedRoute>
                    <MainLayout>
                        <SettingsMenu />
                    </MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/settings" element={
                <ProtectedRoute>
                    <MainLayout>
                        <SettingsMenu />
                    </MainLayout>
                </ProtectedRoute>
            } />

            {/* User Account & Settings - Specific Sub-Pages */}
            <Route path="/account/*" element={
                <ProtectedRoute>
                    <MainLayout>
                        <UserAccount />
                    </MainLayout>
                </ProtectedRoute>
            } />

            <Route path="/settings/*" element={
                <ProtectedRoute>
                    <MainLayout>
                        <UserSettings />
                    </MainLayout>
                </ProtectedRoute>
            } />

            <Route path="/postage" element={
                <ProtectedRoute>
                    <MainLayout>
                        <PostagePage />
                    </MainLayout>
                </ProtectedRoute>
            } />

            {/* Action Center & Checkout flows */}
            {/* /checkout — add payment method then come back */}
            <Route path="/checkout" element={
                <ProtectedRoute>
                    <MainLayout>
                        <BillingPayments />
                    </MainLayout>
                </ProtectedRoute>
            } />

            <Route path="/checkout/delivery/:conversationId" element={
                <ProtectedRoute>
                    <MainLayout>
                        <CheckoutDelivery />
                    </MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/checkout/success/:transactionId" element={
                <ProtectedRoute>
                    <MainLayout>
                        <CheckoutSuccess />
                    </MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/schedule/:conversationId" element={
                <ProtectedRoute>
                    <MainLayout>
                        <SchedulePickup />
                    </MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/deal-confirm/:conversationId" element={
                <ProtectedRoute>
                    <MainLayout>
                        <DealConfirmation />
                    </MainLayout>
                </ProtectedRoute>
            } />
            {/* Action Center routes */}
            <Route path="/action-center" element={
                <ProtectedRoute>
                    <MainLayout>
                        <ActionCenterMenu />
                    </MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/action-center/:id" element={
                <ProtectedRoute>
                    <MainLayout>
                        <SingleItemAction />
                    </MainLayout>
                </ProtectedRoute>
            } />

            <Route path="/orders/*" element={
                <ProtectedRoute>
                    <MainLayout>
                        <Dashboard /> {/* Placeholder */}
                    </MainLayout>
                </ProtectedRoute>
            } />

            <Route path="/cart" element={
                <ProtectedRoute>
                    <MainLayout>
                        <Dashboard /> {/* Placeholder */}
                    </MainLayout>
                </ProtectedRoute>
            } />

            {/* Informational Routes */}
            <Route path="/about" element={<AboutUs />} />
            <Route path="/green-future" element={<GreenFuture />} />
            <Route path="/sustainability" element={<Sustainability />} />
            <Route path="/accessibility" element={<Accessibility />} />
            <Route path="/press" element={<Press />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/walking-distance" element={<WalkingDistance />} />
            <Route path="/pick-up" element={<PickItUp />} />
            <Route path="/loyalty" element={<Loyalty />} />
            <Route path="/fees" element={<FeeSchedule />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/customer-support" element={<CustomerSupport />} />
            <Route path="/safety-guidelines" element={<SafetyGuidelines />} />
            <Route path="/platform" element={<OurPlatform />} />
            <Route path="/apps" element={<MobileApps />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/cookies-policy" element={<Cookies />} />
            <Route path="/license" element={<License />} />
            <Route path="/patents" element={<Patents />} />
            <Route path="/do-not-sell" element={<DoNotSell />} />
            <Route path="/modern-slavery" element={<ModernSlavery />} />
            <Route path="/policy-updates" element={<PolicyUpdates />} />
            <Route path="/item-info" element={<ItemInfo />} />
            <Route path="/social-clubs" element={
                <MainLayout>
                    <SocialClubs />
                </MainLayout>
            } />
            <Route path="/event-room/:id" element={
                <ProtectedRoute>
                    <MainLayout>
                        <EventRoom />
                    </MainLayout>
                </ProtectedRoute>
            } />

            {/* Trending Routes */}
            <Route path="/trending" element={<Trending type="general" />} />
            <Route path="/trending/women" element={<Trending type="women" />} />
            <Route path="/trending/men" element={<Trending type="men" />} />
            <Route path="/trending/children" element={<Trending type="children" />} />
            <Route path="/trending/gallery/:id" element={<TrendingGallery />} />
        </Routes>
    );
};

export default AppRoutes;

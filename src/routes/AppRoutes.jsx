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
import Home from '../pages/home/Home';
import ProductDetails from '../pages/product/ProductDetails';
import UserAccount from '../pages/user-account/UserAccount';
import EnquiryProcess from '../pages/chat/EnquiryProcess';
import ActionCenterMenu from '../pages/action-center/ActionCenterMenu';
import SingleItemAction from '../pages/action-center/SingleItemAction';
import CheckoutDelivery from '../pages/checkout/CheckoutDelivery';
import CheckoutSuccess from '../pages/checkout/CheckoutSuccess';
import SchedulePickup from '../pages/action-center/SchedulePickup';
import DealConfirmation from '../pages/action-center/DealConfirmation';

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

            {/* Onboarding Pages (can use simplified layouts or none) */}
            <Route path="/cookies" element={<CookiesConsent />} />
            <Route path="/cookies/settings" element={<CookieSettings />} />
            <Route path="/welcome" element={<Welcome />} />

            {/* Main App Routes with Main Layout */}
            <Route path="/" element={
                <MainLayout>
                    <Home />
                </MainLayout>
            } />

            <Route path="/search" element={
                <MainLayout>
                    <Home /> {/* Placeholder for search */}
                </MainLayout>
            } />

            <Route path="/product/:id" element={
                <MainLayout>
                    <ProductDetails />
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
            <Route path="/member/*" element={
                <ProtectedRoute>
                    <MainLayout>
                        <Dashboard />
                    </MainLayout>
                </ProtectedRoute>
            } />

            {/* User Account & Settings */}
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
                        <UserAccount />
                    </MainLayout>
                </ProtectedRoute>
            } />

            {/* Action Center & Checkout flows */}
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
        </Routes>
    );
};

export default AppRoutes;

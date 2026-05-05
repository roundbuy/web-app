import React from 'react';
import { useNavigate, useLocation, Routes, Route } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../context/TranslationContext';
import { 
    Megaphone, Tag, Mail, MessageSquare, Calendar, Eye, MapPin, 
    CreditCard, HelpCircle, MessageCircle, Heart, Gift, Star, Share2, 
    ChevronRight, ChevronLeft, Camera, User as UserIcon, Bell, Info
} from 'lucide-react';
import '../user-account/UserAccount.css'; // Reusing the same CSS

import UnifiedSidebar from '../../components/layout/UnifiedSidebar';

// Sub-Pages Modules
import Offers from '../user-account/offers/Offers';
import OfferHistory from '../user-account/offers/OfferHistory';
import MyAds from '../user-account/my-ads/MyAds';
import MyAdsDetail from '../user-account/my-ads/MyAdsDetail';
import EditAdLocations from '../user-account/my-ads/EditAdLocations';
import Rewards from '../user-account/rewards/Rewards';
import ActionCenterMenu from '../action-center/ActionCenterMenu';
import ActionInbox from '../action-center/ActionInbox';
import Favourites from '../user-account/favourites/Favourites';
import Feedbacks from '../user-account/feedbacks/Feedbacks';
import Resolutions from '../user-account/resolutions/Resolutions';
import Membership from '../user-account/membership/Membership';
import Locations from '../user-account/locations/Locations';
import AddLocation from '../user-account/locations/AddLocation';
import VisibilityBoosts from '../user-account/visibility-boosts/VisibilityBoosts';
import VisibilityAdChoices from '../user-account/visibility-boosts/VisibilityAdChoices';
import VisibilityProductSelector from '../user-account/visibility-boosts/VisibilityProductSelector';
import VisibilityCart from '../user-account/visibility-boosts/VisibilityCart';
import VisibilityPayment from '../user-account/visibility-boosts/VisibilityPayment';
import VisibilityTransactionSuccess from '../user-account/visibility-boosts/VisibilityTransactionSuccess';
import MyFeedbacks from '../user-account/feedbacks/MyFeedbacks';
import GiveFeedback from '../user-account/feedbacks/GiveFeedback';
import FeedbackStatus from '../user-account/feedbacks/FeedbackStatus';
import PickUps from '../user-account/pick-ups/PickUps';
import Review from '../user-account/review/Review';
import Share from '../user-account/share/Share';
import DisputeDetail from '../user-account/resolutions/DisputeDetail';
import IssueDetail from '../user-account/resolutions/IssueDetail';
import ClaimDetail from '../user-account/resolutions/ClaimDetail';
import TicketDetail from '../user-account/resolutions/TicketDetail';
import CreateDisputeWizard from '../user-account/resolutions/CreateDisputeWizard';
import NotificationCenter from '../user-account/notifications/NotificationCenter';
import NotificationSettings from '../user-account/notifications/NotificationSettings';
import Analytics from '../user-account/analytics/Analytics';

const UserSettings = () => {
    const { user } = useAuth();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();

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
        { id: 'my-ads', title: 'My Listings' },
        { id: 'manage-offers', title: 'Manage offers' },
        { id: 'action-inbox', title: 'Action Inbox' },
        { id: 'action-center', title: 'Action Center' },
        { id: 'pick-ups', title: 'Pick Ups' },
        { id: 'visibility-boosts', title: 'Visibility Boosts' },
        { id: 'locations', title: 'My locations' },
        { id: 'memberships', title: 'Membership' },
        { id: 'resolutions', title: 'My Resolutions' },
        { id: 'feedbacks', title: t('account.feedbacks', 'Feedbacks') },
        { id: 'favourites', title: t('profile.favorites', 'Favourites') },
        { id: 'rewards', title: 'My Rewards' },
        { id: 'analytics', title: 'Profit Meters' },
        { id: 'notifications', title: 'Notification & Chat center' },
        { id: 'notification-settings', title: 'Notification Settings' },
        { id: 'review', title: t('account.review', 'Review') },
        { id: 'share', title: t('account.share', 'Share') },
    ];

    const activeItem = allItems.find(item => item.id === currentTabId);

    if (!user) {
        return (
            <div className="container dashboard-container auth-prompt">
                <h2>Please log in to view your settings details</h2>
                <button className="btn-primary" onClick={() => navigate('/login')}>Log In</button>
            </div>
        );
    }

    return (
        <div className="settings-page-wrapper">
            <div className="settings-layout container">

                {/* Left Sidebar */}
                <UnifiedSidebar currentTabId={currentTabId} />

                {/* Right Content Area */}
                <div className="settings-content-area">
                    <div className="settings-content-header">
                        <button className="mobile-back-btn" onClick={() => navigate('/settings')}>
                            <ChevronLeft size={24} color="#111827" />
                            <span>Back</span>
                        </button>
                        <h2>{activeItem?.title || 'User Settings'}</h2>
                    </div>
                    <div className="settings-content-body">
                        <Routes>
                            <Route index element={
                                <div className="desktop-placeholder">
                                    <UserIcon size={48} color="#ccc" />
                                    <h2>Select an item</h2>
                                    <p>Select an item from the sidebar to view details.</p>
                                    <button 
                                        className="restart-tour-btn"
                                        onClick={() => {
                                            localStorage.removeItem('searchPageTourCompleted');
                                            alert(t('Search page tour has been reset. It will appear next time you visit the search page.'));
                                            navigate('/search');
                                        }}
                                    >
                                        <HelpCircle size={18} />
                                        {t('Restart Search Tour')}
                                    </button>
                                </div>
                            } />
                            <Route path="manage-offers" element={<Offers />} />
                            <Route path="manage-offers/:advertisementId" element={<OfferHistory />} />
                            <Route path="action-center" element={<ActionCenterMenu isEmbedded={true} />} />
                            <Route path="action-inbox" element={<ActionInbox />} />
                            <Route path="my-ads" element={<MyAds />} />
                            <Route path="my-ads/:id" element={<MyAdsDetail />} />
                            <Route path="my-ads/:id/locations" element={<EditAdLocations />} />
                            <Route path="rewards" element={<Rewards />} />
                            <Route path="favourites" element={<Favourites />} />
                            <Route path="feedbacks" element={<Feedbacks />} />
                            <Route path="feedbacks/my" element={<MyFeedbacks />} />
                            <Route path="feedbacks/give" element={<GiveFeedback />} />
                            <Route path="feedbacks/status" element={<FeedbackStatus />} />
                            <Route path="resolutions" element={<Resolutions />} />
                            <Route path="resolutions/dispute/:id" element={<DisputeDetail />} />
                            <Route path="resolutions/issue/:id" element={<IssueDetail />} />
                            <Route path="resolutions/claim/:id" element={<ClaimDetail />} />
                            <Route path="resolutions/ticket/:id" element={<TicketDetail />} />
                            <Route path="resolutions/create" element={<CreateDisputeWizard />} />
                            <Route path="memberships" element={<Membership />} />
                            <Route path="locations" element={<Locations />} />
                            <Route path="locations/add" element={<AddLocation />} />
                            <Route path="visibility-boosts" element={<VisibilityBoosts />} />
                            <Route path="visibility-boosts/choices" element={<VisibilityAdChoices />} />
                            <Route path="visibility-boosts/products" element={<VisibilityProductSelector />} />
                            <Route path="visibility-boosts/cart" element={<VisibilityCart />} />
                            <Route path="visibility-boosts/payment" element={<VisibilityPayment />} />
                            <Route path="visibility-boosts/success" element={<VisibilityTransactionSuccess />} />
                            <Route path="pick-ups" element={<PickUps />} />
                            <Route path="notifications" element={<NotificationCenter />} />
                            <Route path="notification-settings" element={<NotificationSettings />} />
                            <Route path="analytics" element={<Analytics />} />
                            <Route path="review" element={<Review />} />
                            <Route path="share" element={<Share />} />
                        </Routes>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default UserSettings;

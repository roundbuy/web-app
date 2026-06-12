import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, FileSearch, MailOpen, CreditCard, PackageCheck, Calendar, Tags, Star } from 'lucide-react';
import messagingService from '../../services/messagingService';
import PostageModal from '../../components/modals/PostageModal';
import './SingleItemAction.css';

const SingleItemAction = () => {
    const { id: conversationId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    // Safety check if accessed directly
    const {
        advertisementId,
        itemTitle,
        itemPrice,
        itemImage,
        otherUserName,
        type // 'selling' or 'buying'
    } = location.state || {}; // If empty, we could fetch from an endpoint, but for now we expect routing state.

    const [actionStatus, setActionStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showPostageModal, setShowPostageModal] = useState(false);

    const activeTab = type || 'buying';
    const displayRole = activeTab === 'selling' ? 'SELLING' : 'BUYING';
    const otherUserRole = activeTab === 'selling' ? 'Buyer' : 'Seller';
    const headerTitle = activeTab === 'selling' ? 'Seller Actions' : 'Buyer Actions';

    useEffect(() => {
        if (!conversationId) return;

        const fetchActionStatus = async () => {
            setLoading(true);
            try {
                // messagingService.getActionStatus uses /buyer-seller/action-status/:conversationId
                const res = await messagingService.getActionStatus(conversationId);
                if (res.data?.success && res.data?.data) {
                    setActionStatus(res.data.data);
                }
            } catch (error) {
                console.error('Failed to fetch action status:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchActionStatus();
    }, [conversationId]);

    const buyingSteps = [
        { id: 1, title: 'Buyer enquiries to Seller',   actionDesc: 'Ask for more info & photos',         route: `/chat/${advertisementId}`,              Icon: FileSearch },
        { id: 2, title: 'Make a Buyer offer to Seller', actionDesc: 'Give a reasonable offer for the item', route: `/chat/${advertisementId}`,              Icon: MailOpen },
        { id: 3, title: 'Pay the item',                actionDesc: 'Pay the item to RoundBuy',            route: `/checkout/delivery/${conversationId}`,   Icon: CreditCard },
        { id: 4, title: 'Schedule a Pick Up',          actionDesc: 'Suggest, reschedule and accept dates', route: `/schedule/${conversationId}`,            Icon: Calendar },
        { id: 5, title: 'Deal confirmation',           actionDesc: 'Confirm or disconfirm deal',          route: `/deal-confirm/${conversationId}`,         Icon: Tags },
        { id: 6, title: 'Give Feedback',               actionDesc: 'Provide Feedback and ratings',        route: `/feedback/${conversationId}`,             Icon: Star },
    ];

    const sellingSteps = [
        { id: 1, title: 'Seller responds to Enquiries', actionDesc: 'Provide photos or info to buyer',     route: `/chat/${advertisementId}`,              Icon: FileSearch },
        { id: 2, title: 'Accept or Decline an Offer',   actionDesc: 'Review and respond to buyer offer',   route: `/chat/${advertisementId}`,              Icon: MailOpen },
        { id: 3, title: 'Sold the item (escrow)',        actionDesc: 'Item held in escrow until pickup',    route: `/checkout/delivery/${conversationId}`,   Icon: PackageCheck },
        { id: 4, title: 'Schedule a Pick Up',            actionDesc: 'Agree on date, time and location',    route: `/schedule/${conversationId}`,            Icon: Calendar },
        { id: 5, title: 'Deal confirmation',             actionDesc: 'Confirm or disconfirm deal',          route: `/deal-confirm/${conversationId}`,         Icon: Tags },
        { id: 6, title: 'Give Feedback',                 actionDesc: 'Provide Feedback and ratings',        route: `/feedback/${conversationId}`,             Icon: Star },
    ];

    const stepsList = activeTab === 'selling' ? sellingSteps : buyingSteps;

    const handleStepPress = (step) => {
        // Validation: Step 4 (Schedule Pick Up) is only available if 'pickup' was selected
        if (step.id === 4 && actionStatus?.meta?.deliveryOption && actionStatus.meta.deliveryOption !== 'pickup') {
            alert("This order was checked out using a different delivery method (e.g. Courier), so pick up scheduling is disabled.");
            return;
        }

        // Validation: Rule 7 (Step 6 is locked until Step 5 is complete)
        if (step.id === 6 && actionStatus && !actionStatus.step5) {
            alert("You cannot leave feedback until the Deal Confirmation (Step 5) is completed by both parties.");
            return;
        }

        // Navigate passing state similar to mobile app
        navigate(step.route, {
            state: {
                conversationId,
                advertisementId,
                title: itemTitle,
                offerAmount: itemPrice,
                itemImage,
                role: activeTab,
                otherUserName,
                offerId: actionStatus?.meta?.offerId,
                advertisementTitle: itemTitle,
                reviewedUserId: activeTab === 'buying' ? actionStatus?.meta?.sellerId : actionStatus?.meta?.buyerId,
                transactionType: activeTab === 'buying' ? 'buy' : 'sell',
                images: [itemImage]
            }
        });
    };

    // Helper to get full image URL
    const getFullImageUrl = (imagePath) => {
        if (!imagePath) return 'https://via.placeholder.com/80';
        if (imagePath.startsWith('http')) return imagePath;
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        return `${apiUrl}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
    };

    if (!location.state) {
        return (
            <div className="single-action-root">
                <div className="container" style={{ padding: '40px 20px', textAlign: 'center' }}>
                    <p>No action item currently selected. Please go back.</p>
                    <button className="back-btn" onClick={() => navigate('/action-center')} style={{ marginTop: '20px' }}>
                        <ChevronLeft size={24} />
                        <h2>Back to Action Center</h2>
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="single-action-root">
            <div className="container single-action-container">
                <div className="single-action-header">
                    <button className="back-btn" onClick={() => navigate(-1)}>
                        <ChevronLeft size={24} />
                        <h2>{headerTitle}</h2>
                    </button>
                </div>

                {loading ? (
                    <div className="loading-spinner">Loading item details...</div>
                ) : (
                    <div className="single-action-content">
                        {/* LEFT COLUMN: Product Details */}
                        <div className="left-column">
                            <img src={getFullImageUrl(itemImage)} alt={itemTitle} className="item-large-image" />
                            <div className="item-details-block">
                                <h3 className="item-title-large">{itemTitle}</h3>
                                <p className="item-price-large">£{itemPrice || '0.00'}</p>
                                <p className="item-location-info">With {otherUserRole} in Pori</p>
                                <p className="item-distance-info">
                                    Walking distance: 15 mins / 1km
                                </p>
                            </div>

                            <div className="action-buttons-group">
                                {activeTab === 'buying' ? (
                                    <button className="btn-primary">Purchase this item</button>
                                ) : (
                                    <>
                                        <button className="btn-primary" onClick={() => setShowPostageModal(true)}>
                                            <PackageCheck size={18} />
                                            Shipping Label
                                        </button>
                                        <button className="btn-secondary">Reserve item to Buyer</button>
                                    </>
                                )}
                                <button className="btn-secondary">View Listing</button>
                            </div>
                        </div>

                        {/* RIGHT COLUMN: Steps List */}
                        <div className="right-column">
                            <div className="steps-list">
                                {stepsList.map((step) => {
                                    const isDone = actionStatus ? actionStatus[`step${step.id}`] : false;
                                    return (
                                        <div key={step.id} className="step-card" onClick={() => handleStepPress(step)}>
                                            <div className="step-badge-col">
                                                <span className="step-num">{step.id}.</span>
                                                <span className="step-text">Step</span>
                                            </div>
                                            <div className="step-icon-col">
                                                <step.Icon size={28} strokeWidth={1.5} className="step-type-icon" />
                                            </div>
                                            <div className="step-info-col">
                                                <h5 className="step-title">{step.title}</h5>
                                                <p className="step-desc">{step.actionDesc}</p>
                                            </div>
                                            <div className="step-status-col">
                                                <span className={`status-dot ${isDone ? 'done' : 'undone'}`}></span>
                                            </div>
                                            <div className="step-arrow-col">
                                                <ChevronRight size={24} color="#000" />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <PostageModal 
                isOpen={showPostageModal} 
                onClose={() => setShowPostageModal(false)} 
                orderId={actionStatus?.meta?.orderId}
            />
        </div>
    );
};

export default SingleItemAction;

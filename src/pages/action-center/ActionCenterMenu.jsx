import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, MessageSquare, FileSearch, MailOpen, CreditCard, PackageCheck, Calendar, Tags, Star } from 'lucide-react';
import messagingService from '../../services/messagingService';
import './ActionCenterMenu.css';

const BUYER_STEPS = [
    { label: 'Enquiry',  minStep: 1, Icon: FileSearch },
    { label: 'Offers',   minStep: 2, Icon: MailOpen },
    { label: 'Paid',     minStep: 3, Icon: CreditCard },
    { label: 'Schedule', minStep: 5, Icon: Calendar },
    { label: 'Deal',     minStep: 6, Icon: Tags },
];

const SELLER_STEPS = [
    { label: 'Enquiry',  minStep: 1, Icon: FileSearch },
    { label: 'Offers',   minStep: 2, Icon: MailOpen },
    { label: 'Sold',     minStep: 3, Icon: PackageCheck },
    { label: 'Schedule', minStep: 5, Icon: Calendar },
    { label: 'Deal',     minStep: 6, Icon: Tags },
];

const ActionCenterMenu = ({ isEmbedded = false }) => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('selling');
    const [buyerMessages, setBuyerMessages] = useState([]);
    const [sellerMessages, setSellerMessages] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMessages = async () => {
            setLoading(true);
            try {
                const response = await messagingService.getActionCenterList(activeTab);
                if (response.data?.success) {
                    if (activeTab === 'buying') {
                        setBuyerMessages(response.data.data || []);
                    } else {
                        setSellerMessages(response.data.data || []);
                    }
                }
            } catch (error) {
                console.error('Failed to fetch action center messages:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchMessages();
    }, [activeTab]);

    const handleViewActions = (item) => {
        navigate(`/action-center/${item.conversationId}`, {
            state: {
                conversationId: item.conversationId,
                advertisementId: item.advertisementId,
                itemTitle: item.itemTitle,
                itemPrice: item.itemPrice,
                itemImage: item.itemImage,
                otherUserName: item.username,
                type: activeTab
            }
        });
    };

    const dataToRender = activeTab === 'buying' ? buyerMessages : sellerMessages;

    const getFullImageUrl = (imagePath) => {
        if (!imagePath) return null;
        if (imagePath.startsWith('http')) return imagePath;
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        return `${apiUrl}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
    };

    const getCurrentStep = (item) => {
        return item.stepNumber ? parseInt(item.stepNumber.split('/')[0]) : 1;
    };

    return (
        <div className={`ac-root ${isEmbedded ? 'embedded' : ''}`}>
            <div className={isEmbedded ? '' : 'container'}>
                {!isEmbedded && (
                    <div className="ac-header">
                        <button className="ac-back-btn" onClick={() => navigate(-1)}>
                            <ChevronLeft size={22} />
                            <span>My Sell &amp; Buy Actions</span>
                        </button>
                    </div>
                )}

                {/* Tabs */}
                <div className="ac-tabs">
                    <button
                        className={`ac-tab-btn ${activeTab === 'selling' ? 'active' : ''}`}
                        onClick={() => setActiveTab('selling')}
                    >
                        Selling
                    </button>
                    <button
                        className={`ac-tab-btn ${activeTab === 'buying' ? 'active' : ''}`}
                        onClick={() => setActiveTab('buying')}
                    >
                        Buying
                    </button>
                </div>

                {/* Content */}
                <div className="ac-content">
                    {loading ? (
                        <div className="ac-loading">Loading...</div>
                    ) : dataToRender.length === 0 ? (
                        <div className="ac-empty">
                            <MessageSquare size={56} color="#d1d5db" />
                            <p>No active items in Action Center.</p>
                        </div>
                    ) : (
                        <div className="ac-grid">
                            {dataToRender.map((item) => {
                                const currentStep = getCurrentStep(item);
                                const imageUrl = getFullImageUrl(item.itemImage);

                                return (
                                    <div key={item.id || item.conversationId} className="ac-card">
                                        {/* Product Image */}
                                        <div className="ac-card-image">
                                            {imageUrl ? (
                                                <img src={imageUrl} alt={item.itemTitle || 'Item'} />
                                            ) : (
                                                <div className="ac-card-image-placeholder" />
                                            )}
                                        </div>

                                        <div className="ac-indicators">
                                            {(activeTab === 'buying' ? BUYER_STEPS : SELLER_STEPS).map((step, index) => {
                                                const isFinished = currentStep > step.minStep;
                                                const StepIcon = step.Icon;
                                                return (
                                                    <div key={index} className="ac-indicator-item">
                                                        <StepIcon
                                                            size={22}
                                                            className={`ac-step-icon ${isFinished ? 'finished' : 'undone'}`}
                                                        />
                                                        <span className="ac-indicator-label">
                                                            {step.label.split('\n')[0]}<br />
                                                            {step.label.split('\n')[1]}
                                                        </span>
                                                        <span className={`ac-dot ${isFinished ? 'finished' : 'undone'}`} />
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {/* View Actions Button */}
                                        <button
                                            className="ac-view-btn"
                                            onClick={() => handleViewActions(item)}
                                        >
                                            View Actions
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {!isEmbedded && dataToRender.length > 0 && (
                    <div className="ac-footer-text">
                        Read our <a href="#" className="ac-footer-link">Safety Guidelines &amp; Disclaimers</a>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ActionCenterMenu;

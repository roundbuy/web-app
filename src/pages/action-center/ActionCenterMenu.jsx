import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import messagingService from '../../services/messagingService';
import './ActionCenterMenu.css';

const ActionCenterMenu = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('selling'); // 'selling' or 'buying'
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

    // Helper to get full image URL (mirrored from mobile utils if needed)
    const getFullImageUrl = (imagePath) => {
        if (!imagePath) return 'https://via.placeholder.com/300x400';
        if (imagePath.startsWith('http')) return imagePath;
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        return `${apiUrl}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
    };

    return (
        <div className="action-center-root">
            <div className="container">
                <div className="action-center-header">
                    <button className="back-btn" onClick={() => navigate(-1)}>
                        <ChevronLeft size={24} />
                        <h2>My Sell & Buy Actions</h2>
                    </button>
                </div>

                <div className="action-center-tabs">
                    <button
                        className={`tab-btn ${activeTab === 'selling' ? 'active' : ''}`}
                        onClick={() => setActiveTab('selling')}
                    >
                        Selling
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'buying' ? 'active' : ''}`}
                        onClick={() => setActiveTab('buying')}
                    >
                        Buying
                    </button>
                </div>

                <div className="action-center-content">
                    {loading ? (
                        <div className="loading-spinner">Loading...</div>
                    ) : dataToRender.length === 0 ? (
                        <div className="empty-state">
                            <p>No active items in Action Center.</p>
                        </div>
                    ) : (
                        <div className="action-grid">
                            {dataToRender.map((item) => {
                                // Replicate mobile app's dynamic action text mapping
                                let dynamicActionText = item.actionText ? item.actionText.replace('Action: ', '') : '';

                                if (dynamicActionText === 'Provide item info!') dynamicActionText = 'Answer Buyer enquiries!';
                                if (dynamicActionText === 'Make a new Offer!') dynamicActionText = 'Make a Buyer Offer!';
                                if (dynamicActionText === 'See Offer!') dynamicActionText = 'Make a Buyer Offer!';
                                if (dynamicActionText === 'Pay to confirm Deal!') dynamicActionText = 'Purchase Item!';

                                const currentStep = item.stepNumber ? parseInt(item.stepNumber.split('/')[0]) : 1;

                                return (
                                    <div key={item.id} className="action-card">
                                        <div className="card-image-wrapper">
                                            <img
                                                src={getFullImageUrl(item.itemImage)}
                                                alt={item.itemTitle || 'Item'}
                                                className="card-image"
                                            />
                                        </div>
                                        <div className="card-indicators">
                                            <div className="indicator-col">
                                                <span className={`dot ${currentStep >= 1 ? 'red' : 'grey'}`}></span>
                                                <span className="indicator-text">Enquiry<br />info & photos</span>
                                            </div>
                                            <div className="indicator-col">
                                                <span className={`dot ${currentStep >= 2 ? 'red' : 'grey'}`}></span>
                                                <span className="indicator-text">Respond<br />to Offer</span>
                                            </div>
                                            <div className="indicator-col">
                                                <span className={`dot ${currentStep >= 3 ? 'red' : 'grey'}`}></span>
                                                <span className="indicator-text">Confirm<br />a Deal</span>
                                            </div>
                                            <div className="indicator-col">
                                                <span className={`dot ${currentStep >= 5 ? 'red' : 'grey'}`}></span>
                                                <span className="indicator-text">Schedule<br />a Pick Up</span>
                                            </div>
                                            <div className="indicator-col">
                                                <span className={`dot ${currentStep >= 6 ? 'red' : 'grey'}`}></span>
                                                <span className="indicator-text">Give<br />Feedback</span>
                                            </div>
                                        </div>
                                        <button
                                            className="view-actions-btn"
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
            </div>
        </div>
    );
};

export default ActionCenterMenu;

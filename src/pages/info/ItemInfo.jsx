import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import './ItemInfo.css';

const ItemInfo = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { code } = location.state || {};

    return (
        <div className="item-info-container container">
            <header className="item-info-header">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                    <span>Back to Product</span>
                </button>
            </header>
            
            <div className="item-info-content">
                <h1 className="info-title">Item Security Information</h1>
                <div className="info-card">
                    <h3>Item Code: <span className="highlight-code">{code || 'N/A'}</span></h3>
                    <div className="info-body">
                        <p>This code is a unique identifier for this listing on RoundBuy.</p>
                        <p className="placeholder-text">
                            Detailed security and authentication content will be provided soon. 
                            RoundBuy ensures all items with unique codes are tracked for buyer protection.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ItemInfo;

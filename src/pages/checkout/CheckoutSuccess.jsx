import React from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle, ChevronLeft } from 'lucide-react';
import moment from 'moment';
import './CheckoutSuccess.css';

const CheckoutSuccess = () => {
    const { transactionId: urlTransactionId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    // From router state
    const { 
        advertisementId, 
        conversationId,
        title, 
        amount,
        paymentMethod,
        transactionId: stateTransactionId,
        offerAmount,
        itemImage,
        role,
        otherUserName
    } = location.state || {};

    const finalTransactionId = stateTransactionId || urlTransactionId || '1029384756';
    const displayTransactionId = `**** **** ${String(finalTransactionId).slice(-4)}`;
    const displaySessionId = `CHG${Math.floor(Math.random() * 100000000)}`;
    const currentTime = moment().format('hh:mm A');
    const currentDate = moment().format('DD MMMM YYYY');

    const handleDone = () => {
        if (conversationId && advertisementId) {
            navigate(`/action-center/${conversationId}`, {
                state: { 
                    advertisementId, 
                    itemTitle: title,
                    itemPrice: offerAmount,
                    itemImage,
                    otherUserName,
                    type: role || 'buying'
                }
            });
        } else {
            navigate('/action-center');
        }
    };

    return (
        <div className="checkout-success-root">
            <div className="container success-container">
                <div className="success-header">
                    <button className="back-btn" onClick={handleDone}>
                        <ChevronLeft size={24} />
                        <h2>Payment Details</h2>
                    </button>
                </div>

                <div className="success-content">
                    {/* Success Icon Block */}
                    <div className="success-status-block">
                        <div className="icon-outer-circle">
                            <div className="icon-inner-circle">
                                <CheckCircle size={40} color="#fff" />
                            </div>
                        </div>
                        <h1 className="success-title">Payment Successful</h1>
                        <p className="success-subtitle">Successfully Paid £{(parseFloat(amount) || 0).toFixed(2)}</p>
                    </div>

                    {/* Details Block */}
                    <div className="receipt-details-block">
                        <h3 className="details-header">DETAILS</h3>
                        
                        <div className="detail-row">
                            <span className="detail-label">Transaction ID</span>
                            <span className="detail-value">{displayTransactionId}</span>
                        </div>
                        <div className="receipt-divider" />

                        <div className="detail-row">
                            <span className="detail-label">Time</span>
                            <span className="detail-value">{currentTime}</span>
                        </div>
                        <div className="receipt-divider" />

                        <div className="detail-row">
                            <span className="detail-label">Date</span>
                            <span className="detail-value">{currentDate}</span>
                        </div>
                        <div className="receipt-divider" />

                        <div className="detail-row">
                            <span className="detail-label">Payment method</span>
                            <span className="detail-value">{paymentMethod || 'Visa Debit Card'}</span>
                        </div>
                        <div className="receipt-divider" />

                        <div className="detail-row">
                            <span className="detail-label">Session ID</span>
                            <span className="detail-value">{displaySessionId}</span>
                        </div>
                        <div className="receipt-divider" />

                        <div className="detail-row">
                            <span className="detail-label">Total Amount</span>
                            <span className="detail-value-bold">£{(parseFloat(amount) || 0).toFixed(2)}</span>
                        </div>
                    </div>

                    {/* Footnotes */}
                    <div className="success-footnotes">
                        <p className="email-note">A copy of this receipt has been sent to your email as a PDF</p>
                        <p className="seller-note">Seller receives the payment, after successful Pick Up & Inspection</p>
                    </div>

                    {/* Done Button */}
                    <button className="done-btn" onClick={handleDone}>
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CheckoutSuccess;

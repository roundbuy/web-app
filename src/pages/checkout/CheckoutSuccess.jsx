import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import { CheckCircle, MapPin, Truck, ArrowRight } from 'lucide-react';
import './CheckoutSuccess.css';

const CheckoutSuccess = () => {
    const { transactionId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    // From router state
    const { orderDetails, advertisementId, title, itemImage } = location.state || {};

    // In a real app we would fetch the order details by ID if there's no state, but mock for now
    const [countdown, setCountdown] = useState(10);

    useEffect(() => {
        // Auto redirect back to action center after 10 seconds
        const timer = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    navigate('/action-center');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [navigate]);

    return (
        <div className="checkout-success-root">
            <div className="container success-container">
                <div className="success-icon-wrapper">
                    <CheckCircle className="success-icon" size={80} />
                </div>

                <h1 className="success-title">Payment Successful!</h1>
                <p className="success-subtitle">
                    Your order <strong>#{transactionId || '102938'}</strong> has been processed successfully.
                </p>

                <div className="receipt-card">
                    <div className="receipt-header">
                        <h3>Order Summary</h3>
                    </div>
                    {title && (
                        <div className="receipt-item-preview">
                            <img src={itemImage} alt={title} className="receipt-thumb" />
                            <span>{title}</span>
                        </div>
                    )}

                    <div className="receipt-details">
                        <div className="receipt-row">
                            <span>Total Paid</span>
                            <span className="bold">£{orderDetails?.totalAmount || '0.00'}</span>
                        </div>
                        <div className="receipt-row">
                            <span>Delivery Method</span>
                            <span className="flex-value">
                                {orderDetails?.deliveryOption === 'pickup' ? (
                                    <><MapPin size={16} /> Pick up yourself</>
                                ) : (
                                    <><Truck size={16} /> Standard Shipping</>
                                )}
                            </span>
                        </div>
                        <div className="receipt-row">
                            <span>Payment Method</span>
                            <span>{orderDetails?.paymentMethod || 'Card'}</span>
                        </div>
                    </div>
                </div>

                <div className="success-actions">
                    <button className="primary-btn" onClick={() => navigate('/action-center')}>
                        Go to Action Center <ArrowRight size={20} />
                    </button>
                    <Link to="/" className="secondary-link">
                        Back to Home (Redirecting in {countdown}s)
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default CheckoutSuccess;

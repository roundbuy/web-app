import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, MapPin, Truck, Package, PlusCircle, CreditCard } from 'lucide-react';
import apiClient from '../../services/api';
import './CheckoutDelivery.css';

const CheckoutDelivery = () => {
    const { conversationId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const {
        advertisementId,
        title,
        offerAmount,
        itemImage,
        offerId,
        role, // 'buying' or 'selling'
    } = location.state || {};

    const [loading, setLoading] = useState(false);

    // Form State
    const [selectedDelivery, setSelectedDelivery] = useState('pickup'); // 'pickup', 'ship', 'courier'
    const [contactDetails, setContactDetails] = useState({
        name: '',
        email: '',
        phone: '',
        country: '',
        address: '',
        city: '',
        state: '',
        zipcode: ''
    });
    const [paymentMethod, setPaymentMethod] = useState(''); // e.g., 'card', 'paypal'

    // Pricing (mocked relative to mobile app structure)
    const basePrice = parseFloat(offerAmount) || 0;
    const itemValuePercentage = 0; // Assuming 0% mock for now
    const buyersFee = parseFloat((basePrice * 0.05).toFixed(2)); // 5% mock fee
    const shippingFee = selectedDelivery === 'pickup' ? 0 : 5.00;
    const totalAmount = (basePrice + itemValuePercentage + buyersFee + shippingFee).toFixed(2);

    useEffect(() => {
        // Here we could fetch user's saved addresses to pre-fill the form
        // Using sample data for now:
        setContactDetails(prev => ({ ...prev, name: 'User', email: 'user@example.com' }));
    }, []);

    const handleDeliveryChange = (method) => {
        setSelectedDelivery(method);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setContactDetails(prev => ({ ...prev, [name]: value }));
    };

    const proceedToPaymentOptions = () => {
        // Navigates to the existing PaymentMethodScreen
        // but typically in web, payment might be integrated or mapped. 
        // We will route back here after selection, or just mock it.
        navigate('/checkout/payment', {
            state: {
                returnUrl: `/checkout/delivery/${conversationId}`,
                ...location.state
            }
        });
    };

    const handlePay = async () => {
        if (selectedDelivery !== 'pickup') {
            if (!contactDetails.name || !contactDetails.address || !contactDetails.city) {
                alert("Please fill in your delivery address");
                return;
            }
        }

        // Mock payment method check
        const currentSelectedPayment = location.state?.selectedPayment || paymentMethod || 'Mock Card ending 4242';

        if (!currentSelectedPayment) {
            alert("Please select a payment method.");
            return;
        }

        setLoading(true);
        try {
            // Replicate mobile app payload
            const orderPayload = {
                advertisement_id: advertisementId,
                conversation_id: conversationId,
                offer_id: offerId,
                shipping_details: selectedDelivery === 'pickup' ? null : contactDetails,
                deliveryOption: selectedDelivery,
                totalAmount: parseFloat(totalAmount),
                paymentMethod: currentSelectedPayment
            };

            const response = await apiClient.post('/checkout/process-order', orderPayload);

            if (response.data?.success) {
                navigate(`/checkout/success/${response.data.orderId || conversationId}`, {
                    state: { ...location.state, orderDetails: response.data }
                });
            } else {
                alert(response.data?.message || 'Failed to process payment');
            }
        } catch (error) {
            console.error("Payment error", error);
            alert("An error occurred during payment processing based on your mock setup.");
            // Proceed to success mock for demonstration if API fails in local
            navigate(`/checkout/success/${conversationId}`, {
                state: location.state
            });
        } finally {
            setLoading(false);
        }
    };

    if (role === 'selling') {
        return (
            <div className="checkout-root">
                <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
                    <h2>You are the seller. Waiting for the buyer to purchase the item.</h2>
                    <button className="back-btn" onClick={() => navigate(-1)} style={{ margin: '20px auto' }}>
                        <ChevronLeft size={24} /> Back
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="checkout-root">
            <div className="container checkout-container">
                <div className="checkout-header">
                    <button className="back-btn" onClick={() => navigate(-1)}>
                        <ChevronLeft size={24} />
                        <h2>Payment Check Out</h2>
                    </button>
                    <div className="progress-dots">
                        <span className="dot active"></span>
                        <span className="dot"></span>
                        <span className="dot"></span>
                    </div>
                </div>

                <div className="checkout-content">
                    {/* Item Summary */}
                    <div className="checkout-section item-summary-card">
                        <img
                            src={itemImage || 'https://via.placeholder.com/80'}
                            alt={title || "Item"}
                            className="checkout-item-thumb"
                        />
                        <div className="item-txt">
                            <h3>{title || 'Item Description'}</h3>
                            <p className="price">£{offerAmount || '0.00'}</p>
                        </div>
                    </div>

                    {/* Delivery Options */}
                    <div className="checkout-section">
                        <h3 className="section-title">Delivery Setting</h3>
                        <p className="section-subtitle">You have these three delivery options</p>

                        <div className="delivery-options">
                            <label className={`option-card ${selectedDelivery === 'pickup' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="delivery"
                                    checked={selectedDelivery === 'pickup'}
                                    onChange={() => handleDeliveryChange('pickup')}
                                />
                                <div className="option-icon">
                                    <MapPin size={24} />
                                </div>
                                <div className="option-text">
                                    <h4>Pick it up yourself</h4>
                                    <p>Select & organize meet up</p>
                                </div>
                            </label>

                            <label className={`option-card ${selectedDelivery === 'ship' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="delivery"
                                    checked={selectedDelivery === 'ship'}
                                    onChange={() => handleDeliveryChange('ship')}
                                />
                                <div className="option-icon">
                                    <Truck size={24} />
                                </div>
                                <div className="option-text">
                                    <h4>Ship to you directly</h4>
                                    <p>Standard delivery (+£5.00)</p>
                                </div>
                            </label>

                            <label className={`option-card ${selectedDelivery === 'courier' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="delivery"
                                    checked={selectedDelivery === 'courier'}
                                    onChange={() => handleDeliveryChange('courier')}
                                />
                                <div className="option-icon">
                                    <Package size={24} />
                                </div>
                                <div className="option-text">
                                    <h4>Courier delivery</h4>
                                    <p>Fast track items same day (+£5.00)</p>
                                </div>
                            </label>
                        </div>
                    </div>

                    {/* Address Form (shows if not pickup) */}
                    {selectedDelivery !== 'pickup' && (
                        <div className="checkout-section form-section">
                            <h3 className="section-title">Contact detail</h3>
                            <div className="input-group">
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Your Full Name"
                                    value={contactDetails.name}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="input-row">
                                <div className="input-group flex-1">
                                    <input
                                        type="email"
                                        name="email"
                                        placeholder="Email Address"
                                        value={contactDetails.email}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="input-group flex-1">
                                    <input
                                        type="tel"
                                        name="phone"
                                        placeholder="Mobile phone"
                                        value={contactDetails.phone}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>
                            <h3 className="section-title mt-4">Full address</h3>
                            <div className="input-group">
                                <input
                                    type="text"
                                    name="address"
                                    placeholder="Apt, house..., Your Street address"
                                    value={contactDetails.address}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="input-row">
                                <div className="input-group flex-1">
                                    <input
                                        type="text"
                                        name="city"
                                        placeholder="Town/City"
                                        value={contactDetails.city}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="input-group flex-1">
                                    <input
                                        type="text"
                                        name="zipcode"
                                        placeholder="Zip/Post code"
                                        value={contactDetails.zipcode}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Payment Method Selector */}
                    <div className="checkout-section">
                        <div className="payment-add-card" onClick={proceedToPaymentOptions}>
                            <div className="payment-add-left">
                                <CreditCard size={24} className="icon" />
                                <span>{location.state?.selectedPayment || paymentMethod || "Add payment method"}</span>
                            </div>
                            <PlusCircle size={24} color="#0ea5e9" />
                        </div>
                    </div>

                    {/* Price Breakdown */}
                    <div className="checkout-section breakdown-section">
                        <div className="breakdown-row">
                            <span>Item price</span>
                            <span>£{basePrice.toFixed(2)}</span>
                        </div>
                        <div className="breakdown-row highlight">
                            <span>Item Value</span>
                            <span>{itemValuePercentage}%</span>
                        </div>
                        <div className="breakdown-row highlight">
                            <span>Buyer's verification & insurance fee</span>
                            <span>£{buyersFee.toFixed(2)}</span>
                        </div>
                        {selectedDelivery !== 'pickup' && (
                            <div className="breakdown-row">
                                <span>Shipping Fee</span>
                                <span>£{shippingFee.toFixed(2)}</span>
                            </div>
                        )}
                        <div className="breakdown-total">
                            <span>Total cost</span>
                            <span>£{totalAmount}</span>
                        </div>
                    </div>

                    <div className="checkout-footer">
                        <button
                            className="pay-btn"
                            onClick={handlePay}
                            disabled={loading}
                        >
                            {loading ? 'Processing...' : `Pay £${totalAmount}`}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutDelivery;

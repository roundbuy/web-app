import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { 
    ChevronLeft, MapPin, Truck, Package, CreditCard, 
    Wallet as WalletIcon, Lock, CheckCircle, Info 
} from 'lucide-react';
import apiClient from '../../services/api';
import PaymentModal from '../../components/modals/PaymentModal';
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
    } = location.state || {};

    const [loading, setLoading] = useState(false);
    const [config, setConfig] = useState(null);
    const [selectedDelivery, setSelectedDelivery] = useState('pickup');
    const [phone, setPhone] = useState('');
    const [paymentMethod, setPaymentMethod] = useState(null); // { type: 'wallet'|'card', label: '...', paymentId?: string }
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

    useEffect(() => {
        fetchCheckoutConfig();
    }, []);

    const fetchCheckoutConfig = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/checkout/config');
            if (response.data.success) {
                setConfig(response.data.data);
                if (response.data.data.savedAddress?.phone) {
                    setPhone(response.data.data.savedAddress.phone);
                }
            }
        } catch (error) {
            console.error('Error fetching checkout config:', error);
        } finally {
            setLoading(false);
        }
    };

    const deliveryOptions = [
        { id: 'pickup', title: 'Pick It Up Yourself', subtitle: 'From the item location', icon: MapPin },
        { id: 'ship', title: 'Ship to You', subtitle: 'To your address', icon: Truck },
        { id: 'courier', title: 'Courier delivery', subtitle: 'To your address', icon: Package },
    ];

    const basePrice = parseFloat(offerAmount) || 0;
    const buyerFee = config?.fees?.buyerFee || 1.00;
    const itemValueFeePercent = config?.fees?.itemValueFeePercent || 2.7;
    const itemValueFee = (basePrice * itemValueFeePercent) / 100;
    const totalToPay = basePrice + buyerFee + itemValueFee;

    const handlePaymentMethodSelect = (type) => {
        if (type === 'wallet') {
            setPaymentMethod({ type: 'wallet', label: 'Pay with Wallet' });
        } else if (type === 'card') {
            setIsPaymentModalOpen(true);
        }
    };

    const handlePaymentSuccess = (cardDetails) => {
        setPaymentMethod({ 
            type: 'card', 
            label: `Card (*${cardDetails.last4})`,
            paymentId: cardDetails.id 
        });
        setIsPaymentModalOpen(false);
    };

    const handlePay = async () => {
        if (selectedDelivery !== 'pickup' && !phone) {
            alert('Please provide your phone number for delivery.');
            return;
        }
        if (!paymentMethod) {
            alert('Please choose a payment method.');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                advertisementId,
                conversationId,
                amount: totalToPay,
                deliveryOption: selectedDelivery,
                paymentMethod: paymentMethod.type,
                addressDetails: { phone },
                paymentId: paymentMethod.paymentId || null
            };

            const response = await apiClient.post('/checkout/process-order', payload);

            if (response.data.success) {
                navigate(`/checkout/success/${response.data.orderId || conversationId}`, {
                    state: {
                        ...location.state,
                        amount: totalToPay,
                        paymentMethod: paymentMethod.label,
                        transactionId: response.data.orderId
                    }
                });
            } else {
                alert(response.data.message || 'Payment failed.');
            }
        } catch (error) {
            console.error('Checkout error:', error);
            alert('Something went wrong during checkout.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="checkout-root">
            <div className="container checkout-container">
                <div className="checkout-header">
                    <button className="back-btn" onClick={() => navigate(-1)}>
                        <ChevronLeft size={28} />
                        <h2>Checkout</h2>
                    </button>
                </div>

                <div className="checkout-layout">
                    {/* Left Column: Product and Delivery */}
                    <div className="checkout-left">
                        
                        {/* Product Summary - Moved here from right */}
                        <div className="checkout-card product-summary-card">
                            <div className="item-summary-mini">
                                <img 
                                    src={itemImage || 'https://via.placeholder.com/80'} 
                                    alt={title} 
                                    className="item-summary-thumb"
                                />
                                <div className="item-summary-info">
                                    <h4>{title || 'Product Item'}</h4>
                                    <span className="price">£{basePrice.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Delivery Options */}
                        <div className="checkout-card">
                            <h3 className="section-title">Delivery option</h3>
                            <div className="delivery-options-stack">
                                {deliveryOptions.map((option) => (
                                    <div 
                                        key={option.id}
                                        className={`delivery-option-item ${selectedDelivery === option.id ? 'selected' : ''}`}
                                        onClick={() => setSelectedDelivery(option.id)}
                                    >
                                        <div className="option-radio">
                                            {selectedDelivery === option.id && <div className="radio-dot" />}
                                        </div>
                                        <div className="option-icon-box">
                                            <option.icon size={24} />
                                        </div>
                                        <div className="option-main">
                                            <span className="option-name">{option.title}</span>
                                            <span className="option-desc">{option.subtitle}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="disclaimer-link">
                                <a href="#disclaimer">Our Location & Safety Disclaimers</a>
                            </div>
                        </div>

                        {/* Contact Details (conditional) */}
                        {selectedDelivery !== 'pickup' && (
                            <div className="checkout-card">
                                <h3 className="section-title">Contact details</h3>
                                <input 
                                    type="tel" 
                                    className="contact-phone-input"
                                    placeholder="+ Your phone number"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                />
                            </div>
                        )}
                    </div>

                    {/* Right Column: Price and Payment */}
                    <div className="checkout-right">
                        <div className="checkout-card">
                            <h3 className="section-title">Your price summary</h3>
                            <div className="price-breakdown">
                                <div className="breakdown-row">
                                    <span>Item price</span>
                                    <span>£{basePrice.toFixed(2)}</span>
                                </div>
                                <div className="breakdown-row">
                                    <span>Buyer's Fee</span>
                                    <span>£{buyerFee.toFixed(2)}</span>
                                </div>
                                <div className="breakdown-row">
                                    <span>Item value {itemValueFeePercent}%</span>
                                    <span>£{itemValueFee.toFixed(2)}</span>
                                </div>
                                <div className="breakdown-row total">
                                    <span>Total to pay</span>
                                    <span>£{totalToPay.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="disclaimer-link" style={{ marginTop: '20px', marginBottom: '8px' }}>
                                <a href="#fees">Read our Buyer's fee & item value {itemValueFeePercent}%</a>
                            </div>

                            <hr style={{ margin: '20px 0', border: 'none', borderTop: '1px solid #f3f4f6' }} />

                             {/* Payment Method - Moved here from left */}
                            <h3 className="section-title">Payment method</h3>
                            <div className="payment-methods-stack">
                                {/* Wallet Option */}
                                <div 
                                    className={`payment-method-item ${paymentMethod?.type === 'wallet' ? 'selected' : ''}`}
                                    onClick={() => handlePaymentMethodSelect('wallet')}
                                >
                                    <WalletIcon size={24} color="#6b7280" />
                                    <div className="payment-method-info">
                                        <span className="payment-method-name">Pay with Wallet</span>
                                        <span className="payment-method-sub">Balance: £{(config?.walletBalance || 0).toFixed(2)}</span>
                                    </div>
                                    <div className="option-radio">
                                        {paymentMethod?.type === 'wallet' && <div className="radio-dot" />}
                                    </div>
                                </div>

                                {/* Card Option */}
                                <div 
                                    className={`payment-method-item ${paymentMethod?.type === 'card' ? 'selected' : ''}`}
                                    onClick={() => handlePaymentMethodSelect('card')}
                                >
                                    <CreditCard size={24} color="#6b7280" />
                                    <div className="payment-method-info">
                                        <span className="payment-method-name">Credit & Debit card</span>
                                        <span className="payment-method-sub">
                                            {paymentMethod?.type === 'card' ? paymentMethod.label : 'Pay securely with Stripe'}
                                        </span>
                                    </div>
                                    <div className="option-radio">
                                        {paymentMethod?.type === 'card' && <div className="radio-dot" />}
                                    </div>
                                </div>
                            </div>

                            <button 
                                className="pay-btn" 
                                onClick={handlePay}
                                disabled={loading}
                                style={{ marginTop: '32px' }}
                            >
                                {loading ? 'Processing...' : 'Pay'}
                            </button>

                            <div className="secure-tag">
                                <Lock size={12} />
                                <span>Your payment details are secure encrypted</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <PaymentModal 
                isOpen={isPaymentModalOpen}
                onCancel={() => setIsPaymentModalOpen(false)}
                onSuccess={handlePaymentSuccess}
            />
        </div>
    );
};

export default CheckoutDelivery;

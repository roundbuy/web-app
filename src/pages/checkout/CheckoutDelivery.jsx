import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { 
    ChevronLeft, MapPin, Truck, Package, CreditCard, 
    Wallet as WalletIcon, Lock, CheckCircle, Info, Check, Plus
} from 'lucide-react';
import apiClient from '../../services/api';
import quickCheckoutService from '../../services/quickCheckoutService';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import './CheckoutDelivery.css';

// Stripe Input Common Styling Options
const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      color: '#111827',
      fontSize: '16px',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      '::placeholder': {
        color: '#9ca3af',
      },
    },
    invalid: {
      color: '#ef4444',
      iconColor: '#ef4444',
    },
  },
};

const getCardBrandName = (brand) => {
    if (!brand) return 'Card';
    const b = brand.toLowerCase();
    if (b === 'visa') return 'Visa';
    if (b === 'mastercard') return 'Mastercard';
    if (b === 'amex') return 'American Express';
    return brand.charAt(0).toUpperCase() + brand.slice(1);
};

const CheckoutDeliveryInner = ({ config, fetchCheckoutConfig }) => {
    const { conversationId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const stripe = useStripe();
    const elements = useElements();

    const {
        advertisementId,
        title,
        offerAmount,
        itemImage,
        offerId,
    } = location.state || {};

    const [loading, setLoading] = useState(false);
    const [selectedDelivery, setSelectedDelivery] = useState('pickup');
    const [phone, setPhone] = useState(config?.savedAddress?.phone || '');
    
    // Set default paymentMethod to default card if exists
    const defaultCard = config?.savedPaymentMethods?.find(c => c.is_default === 1 || c.is_default === true);
    const [paymentMethod, setPaymentMethod] = useState(() => {
        if (defaultCard) {
            return { 
                type: 'card', 
                id: defaultCard.id, 
                label: `${getCardBrandName(defaultCard.card_brand)} (*${defaultCard.last_four})`, 
                paymentId: defaultCard.payment_method_id 
            };
        }
        return null;
    });

    const [saveCardFuture, setSaveCardFuture] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');

    // Mock Form State
    const [mockCard, setMockCard] = useState({
        cardNumber: '',
        expiryDate: '',
        cvc: '',
        country: 'United Kingdom',
        zip: '',
    });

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
        setErrorMsg('');

        try {
            let finalPaymentId = null;
            let finalPaymentMethodLabel = paymentMethod.label;

            // Handle new card tokenization/persistence
            if (paymentMethod.type === 'new_card') {
                const key = config?.stripePublishableKey;
                const isMock = !key || key.includes('dummy');

                if (isMock) {
                    if (!mockCard.cardNumber || !mockCard.expiryDate || !mockCard.cvc) {
                        throw new Error('Please fill in all card details.');
                    }
                    const mockId = `pm_mock_${Math.random().toString(36).substr(2, 9)}`;
                    finalPaymentId = mockId;
                    finalPaymentMethodLabel = `Visa (*${mockCard.cardNumber.slice(-4)})`;

                    if (saveCardFuture) {
                        await quickCheckoutService.savePaymentMethod({
                            paymentMethodId: mockId,
                            lastFour: mockCard.cardNumber.slice(-4),
                            cardBrand: 'visa',
                            expiryMonth: mockCard.expiryDate.split('/')[0] || '12',
                            expiryYear: mockCard.expiryDate.split('/')[1] || '27',
                            isDefault: 1
                        });
                    }
                } else {
                    if (!stripe || !elements) {
                        throw new Error('Stripe is not loaded yet. Please try again.');
                    }
                    const cardNumberElement = elements.getElement(CardNumberElement);
                    const zipCode = document.getElementById('bp-zip-input')?.value || '';
                    const countryCode = document.getElementById('bp-country-select')?.value === 'United Kingdom' ? 'GB' : 'US';

                    const { error, paymentMethod: stripePaymentMethod } = await stripe.createPaymentMethod({
                        type: 'card',
                        card: cardNumberElement,
                        billing_details: {
                            address: {
                                postal_code: zipCode,
                                country: countryCode,
                            }
                        }
                    });

                    if (error) {
                        throw new Error(error.message);
                    }

                    finalPaymentId = stripePaymentMethod.id;
                    finalPaymentMethodLabel = `${getCardBrandName(stripePaymentMethod.card.brand)} (*${stripePaymentMethod.card.last4})`;

                    if (saveCardFuture) {
                        await quickCheckoutService.savePaymentMethod({
                            paymentMethodId: stripePaymentMethod.id,
                            lastFour: stripePaymentMethod.card.last4,
                            cardBrand: stripePaymentMethod.card.brand,
                            expiryMonth: stripePaymentMethod.card.exp_month,
                            expiryYear: stripePaymentMethod.card.exp_year,
                            isDefault: 1
                        });
                    }
                }
            } else if (paymentMethod.type === 'card') {
                finalPaymentId = paymentMethod.paymentId;
            }

            const payload = {
                advertisementId,
                conversationId,
                amount: totalToPay,
                deliveryOption: selectedDelivery,
                paymentMethod: paymentMethod.type === 'wallet' ? 'wallet' : 'card',
                addressDetails: { phone },
                paymentId: finalPaymentId
            };

            const response = await apiClient.post('/checkout/process-order', payload);

            if (response.data.success) {
                navigate(`/checkout/success/${response.data.orderId || conversationId}`, {
                    state: {
                        ...location.state,
                        amount: totalToPay,
                        paymentMethod: finalPaymentMethodLabel,
                        transactionId: response.data.orderId
                    }
                });
            } else {
                alert(response.data.message || 'Payment failed.');
            }
        } catch (error) {
            console.error('Checkout error:', error);
            setErrorMsg(error.message || 'Something went wrong during checkout.');
            alert(error.message || 'Something went wrong during checkout.');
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
                        {/* Product Summary */}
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

                        {/* Contact Details */}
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

                            {/* Payment Method Selector Stack */}
                            <h3 className="section-title">Payment method</h3>
                            {errorMsg && <div className="bp-error-banner" style={{ marginBottom: '16px' }}>{errorMsg}</div>}
                            <div className="payment-methods-stack">
                                {/* Wallet Option */}
                                <div 
                                    className={`payment-method-item ${paymentMethod?.type === 'wallet' ? 'selected' : ''}`}
                                    onClick={() => setPaymentMethod({ type: 'wallet', label: 'Pay with Wallet' })}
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

                                {/* Saved Cards */}
                                {config?.savedPaymentMethods && config.savedPaymentMethods.map(card => (
                                    <div 
                                        key={card.id}
                                        className={`payment-method-item ${paymentMethod?.type === 'card' && paymentMethod.id === card.id ? 'selected' : ''}`}
                                        onClick={() => setPaymentMethod({ 
                                            type: 'card', 
                                            id: card.id, 
                                            label: `${getCardBrandName(card.card_brand)} (*${card.last_four})`, 
                                            paymentId: card.payment_method_id 
                                        })}
                                    >
                                        <CreditCard size={24} color="#6b7280" />
                                        <div className="payment-method-info">
                                            <span className="payment-method-name">{getCardBrandName(card.card_brand)} card (*{card.last_four})</span>
                                            <span className="payment-method-sub">Expires {String(card.expiry_month).padStart(2, '0')}/{String(card.expiry_year).slice(-2)}</span>
                                        </div>
                                        <div className="option-radio">
                                            {paymentMethod?.type === 'card' && paymentMethod.id === card.id && <div className="radio-dot" />}
                                        </div>
                                    </div>
                                ))}

                                {/* Use Another Card Option */}
                                <div 
                                    className={`payment-method-item ${paymentMethod?.type === 'new_card' ? 'selected' : ''}`}
                                    onClick={() => setPaymentMethod({ type: 'new_card', label: 'New Card' })}
                                >
                                    <Plus size={24} color="#6b7280" />
                                    <div className="payment-method-info">
                                        <span className="payment-method-name">Use another card</span>
                                        <span className="payment-method-sub">Enter card details below</span>
                                    </div>
                                    <div className="option-radio">
                                        {paymentMethod?.type === 'new_card' && <div className="radio-dot" />}
                                    </div>
                                </div>
                            </div>

                            {/* Inline New Card Inputs */}
                            {paymentMethod?.type === 'new_card' && (
                                <div className="inline-card-form animate-fade-in">
                                    <h4 style={{ margin: '0 0 12px 0', fontSize: '15px', fontWeight: '700', color: '#111827' }}>
                                        {(!config?.stripePublishableKey || config.stripePublishableKey.includes('dummy')) ? 'Mock Card Mode' : 'Card Details'}
                                    </h4>
                                    {(!config?.stripePublishableKey || config.stripePublishableKey.includes('dummy')) ? (
                                        <>
                                            <div className="bp-form-group">
                                                <label>Card number</label>
                                                <div className="bp-input-wrapper">
                                                    <input
                                                        type="text"
                                                        className="bp-input"
                                                        placeholder="4111 2222 3333 4444"
                                                        value={mockCard.cardNumber}
                                                        onChange={(e) => setMockCard({ ...mockCard, cardNumber: e.target.value })}
                                                        maxLength={19}
                                                    />
                                                    <CreditCard size={18} className="bp-input-icon" />
                                                </div>
                                            </div>
                                            <div className="bp-row-inputs">
                                                <div className="bp-form-group bp-half">
                                                    <label>Expiry date</label>
                                                    <input
                                                        type="text"
                                                        className="bp-input"
                                                        placeholder="MM/YY"
                                                        value={mockCard.expiryDate}
                                                        onChange={(e) => setMockCard({ ...mockCard, expiryDate: e.target.value })}
                                                        maxLength={5}
                                                    />
                                                </div>
                                                <div className="bp-form-group bp-half">
                                                    <label>CVC</label>
                                                    <input
                                                        type="text"
                                                        className="bp-input"
                                                        placeholder="CVC"
                                                        value={mockCard.cvc}
                                                        onChange={(e) => setMockCard({ ...mockCard, cvc: e.target.value })}
                                                        maxLength={4}
                                                    />
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="bp-form-group">
                                                <label>Card number</label>
                                                <div className="bp-stripe-input-container">
                                                    <CardNumberElement options={CARD_ELEMENT_OPTIONS} />
                                                </div>
                                            </div>
                                            <div className="bp-row-inputs">
                                                <div className="bp-form-group bp-half">
                                                    <label>Expiry date</label>
                                                    <div className="bp-stripe-input-container">
                                                        <CardExpiryElement options={CARD_ELEMENT_OPTIONS} />
                                                    </div>
                                                </div>
                                                <div className="bp-form-group bp-half">
                                                    <label>CVC</label>
                                                    <div className="bp-stripe-input-container">
                                                        <CardCvcElement options={CARD_ELEMENT_OPTIONS} />
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    <div className="bp-form-group">
                                        <label>Country or region</label>
                                        <select
                                            id="bp-country-select"
                                            className="bp-input select-arrow"
                                            value={(!config?.stripePublishableKey || config.stripePublishableKey.includes('dummy')) ? mockCard.country : undefined}
                                            onChange={(!config?.stripePublishableKey || config.stripePublishableKey.includes('dummy')) ? (e) => setMockCard({ ...mockCard, country: e.target.value }) : undefined}
                                        >
                                            <option value="United Kingdom">United Kingdom</option>
                                            <option value="United States">United States</option>
                                            <option value="Canada">Canada</option>
                                            <option value="Australia">Australia</option>
                                        </select>
                                    </div>

                                    <div className="bp-form-group">
                                        <label>ZIP / Postcode</label>
                                        <input
                                            id="bp-zip-input"
                                            type="text"
                                            className="bp-input"
                                            placeholder="Enter postcode"
                                            value={(!config?.stripePublishableKey || config.stripePublishableKey.includes('dummy')) ? mockCard.zip : undefined}
                                            onChange={(!config?.stripePublishableKey || config.stripePublishableKey.includes('dummy')) ? (e) => setMockCard({ ...mockCard, zip: e.target.value }) : undefined}
                                        />
                                    </div>

                                    <label className="bp-checkbox-wrapper">
                                        <div className={`bp-checkbox ${saveCardFuture ? 'checked' : ''}`}>
                                            {saveCardFuture && <Check size={12} color="#fff" strokeWidth={3} />}
                                        </div>
                                        <input
                                            type="checkbox"
                                            hidden
                                            checked={saveCardFuture}
                                            onChange={() => setSaveCardFuture(!saveCardFuture)}
                                        />
                                        <span>Save this card for future RoundBuy payments</span>
                                    </label>
                                </div>
                            )}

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
        </div>
    );
};

const CheckoutDelivery = () => {
    const [loading, setLoading] = useState(true);
    const [config, setConfig] = useState(null);
    const [stripePromise, setStripePromise] = useState(null);

    const fetchCheckoutConfig = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/checkout/config');
            if (response.data.success) {
                setConfig(response.data.data);
                const key = response.data.data.stripePublishableKey;
                if (key && !key.includes('dummy')) {
                    setStripePromise(loadStripe(key));
                }
            }
        } catch (error) {
            console.error('Error fetching checkout config:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCheckoutConfig();
    }, []);

    if (loading) {
        return (
            <div className="checkout-root">
                <div className="container checkout-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
                    <div className="spinner"></div>
                    <p style={{ marginTop: '16px', fontWeight: '500', color: '#4b5563' }}>Loading checkout...</p>
                </div>
            </div>
        );
    }

    const key = config?.stripePublishableKey;
    const isMock = !key || key.includes('dummy');

    if (!isMock && stripePromise) {
        return (
            <Elements stripe={stripePromise}>
                <CheckoutDeliveryInner config={config} fetchCheckoutConfig={fetchCheckoutConfig} />
            </Elements>
        );
    }

    return <CheckoutDeliveryInner config={config} fetchCheckoutConfig={fetchCheckoutConfig} />;
};

export default CheckoutDelivery;

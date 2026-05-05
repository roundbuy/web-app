import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { loadStripe } from '@stripe/stripe-js';
import {
    Elements,
    CardNumberElement,
    CardExpiryElement,
    CardCvcElement,
    useStripe,
    useElements,
} from '@stripe/react-stripe-js';
import { ChevronLeft, CreditCard, ShieldCheck, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../../../services/api';
import './VisibilityPayment.css';

// ─── Stripe Elements inner form ──────────────────────────────────────────────
const StripeCardForm = ({ total, currency, cartData, onSuccess }) => {
    const { t } = useTranslation();
    const stripe = useStripe();
    const elements = useElements();

    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState(null);
    const [cardState, setCardState] = useState({
        number: { complete: false, error: null },
        expiry: { complete: false, error: null },
        cvc:    { complete: false, error: null },
    });

    const isCardReady =
        cardState.number.complete &&
        cardState.expiry.complete &&
        cardState.cvc.complete;

    const ELEMENT_OPTIONS = {
        style: {
            base: {
                fontSize: '16px',
                color: '#111827',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                '::placeholder': { color: '#9ca3af' },
            },
            invalid: { color: '#ef4444' },
        },
    };

    const handleChange = (field) => (event) => {
        setCardState((prev) => ({
            ...prev,
            [field]: {
                complete: event.complete,
                error: event.error?.message || null,
            },
        }));
        if (event.error) setError(event.error.message);
        else setError(null);
    };

    const handlePay = async () => {
        if (!stripe || !elements || !isCardReady) return;
        setProcessing(true);
        setError(null);

        try {
            // 1. Create payment intent on the backend
            const res = await api.post('/checkout/create-payment-intent', {
                amount: total,
                currency: (cartData.selectedPlan?.currency_code || 'GBP').toUpperCase(),
            });

            if (!res.data.success) throw new Error(res.data.message || 'Failed to create payment intent');
            const { clientSecret } = res.data.data;

            // 2. Confirm card payment via Stripe
            const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
                payment_method: { card: elements.getElement(CardNumberElement) },
            });

            if (stripeError) {
                setError(stripeError.message);
                return;
            }

            if (paymentIntent.status === 'succeeded') {
                onSuccess(paymentIntent.id);
            }
        } catch (err) {
            setError(err.message || t('Payment failed. Please try again.'));
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="vp-stripe-form">
            <div className="vp-card-field-group">
                <label className="vp-field-label">{t('Card Number')}</label>
                <div className={`vp-stripe-input ${cardState.number.error ? 'has-error' : ''}`}>
                    <CreditCard size={18} className="vp-field-icon" />
                    <CardNumberElement options={ELEMENT_OPTIONS} onChange={handleChange('number')} />
                </div>
                {cardState.number.error && <p className="vp-field-error">{cardState.number.error}</p>}
            </div>

            <div className="vp-card-row-split">
                <div className="vp-card-field-group">
                    <label className="vp-field-label">{t('Expiry Date')}</label>
                    <div className={`vp-stripe-input ${cardState.expiry.error ? 'has-error' : ''}`}>
                        <CardExpiryElement options={ELEMENT_OPTIONS} onChange={handleChange('expiry')} />
                    </div>
                    {cardState.expiry.error && <p className="vp-field-error">{cardState.expiry.error}</p>}
                </div>
                <div className="vp-card-field-group">
                    <label className="vp-field-label">{t('CVC')}</label>
                    <div className={`vp-stripe-input ${cardState.cvc.error ? 'has-error' : ''}`}>
                        <CardCvcElement options={ELEMENT_OPTIONS} onChange={handleChange('cvc')} />
                    </div>
                    {cardState.cvc.error && <p className="vp-field-error">{cardState.cvc.error}</p>}
                </div>
            </div>

            {error && (
                <div className="vp-error-banner">
                    <AlertCircle size={16} />
                    <p>{error}</p>
                </div>
            )}

            <button
                className="vp-btn-pay full-width"
                disabled={processing || !isCardReady}
                onClick={handlePay}
            >
                {processing ? (
                    <span className="vp-processing-row">
                        <span className="vp-spinner" />
                        {t('Processing...')}
                    </span>
                ) : (
                    `${t('Pay')} ${currency} ${total.toFixed(2)}`
                )}
            </button>

            <div className="vp-security-info">
                <Lock size={14} />
                <p>{t('Payments are encrypted and secured by Stripe')}</p>
            </div>
        </div>
    );
};

// ─── Outer page ───────────────────────────────────────────────────────────────
const VisibilityPayment = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const routerLocation = useLocation();

    const cartData = routerLocation.state;

    const [stripePromise, setStripePromise] = useState(null);
    const [loadingConfig, setLoadingConfig] = useState(true);
    const [paymentMethod, setPaymentMethod] = useState('stripe');
    const [configError, setConfigError] = useState(null);

    useEffect(() => {
        if (!cartData) {
            navigate('/settings/visibility-boosts');
            return;
        }
        // Fetch the Stripe publishable key from backend
        api.get('/checkout/config')
            .then((res) => {
                const key = res.data?.data?.stripePublishableKey;
                if (key && !key.includes('dummy')) {
                    setStripePromise(loadStripe(key));
                } else {
                    setConfigError(t('Stripe is not configured. Please contact support.'));
                }
            })
            .catch(() => setConfigError(t('Failed to load payment configuration.')))
            .finally(() => setLoadingConfig(false));
    }, [cartData, navigate, t]);

    if (!cartData) return null;

    const { selectedPlan, selectedDistance, selectedProducts } = cartData;
    const planPrice   = parseFloat(selectedPlan?.discounted_price || selectedPlan?.price || 0);
    const productCount = selectedProducts?.length || 1;
    const isShowcase  = selectedPlan?.plan_type === 'show_casing';
    const basePrice   = isShowcase ? planPrice : planPrice * productCount;
    const distancePrice = selectedDistance ? parseFloat(selectedDistance.price || 0) * productCount : 0;
    const subtotal    = basePrice + distancePrice;
    const vat         = subtotal * 0.2;
    const total       = subtotal + vat;
    const currency    = selectedPlan?.currency_code === 'GBP' ? '£' : '£';

    const handlePaymentSuccess = (paymentIntentId) => {
        navigate('/settings/visibility-boosts/success', {
            state: { ...cartData, paymentIntentId },
        });
    };

    return (
        <div className="visibility-payment-container">
            <div className="vp-header">
                <button className="vp-back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                    <span>{t('Payment')}</span>
                </button>
            </div>

            <div className="vp-content">
                {/* Amount banner */}
                <div className="vp-amount-banner">
                    <span className="vp-banner-label">{t('Total to Pay')}</span>
                    <h2 className="vp-banner-amount">{currency} {total.toFixed(2)}</h2>
                    <div className="vp-banner-breakdown">
                        <span>{t('Subtotal')}: {currency}{subtotal.toFixed(2)}</span>
                        <span>{t('VAT (20%)')}: {currency}{vat.toFixed(2)}</span>
                    </div>
                </div>

                {/* Payment method selector */}
                <div className="vp-section">
                    <h3 className="vp-section-title">{t('Select Payment Method')}</h3>
                    <div className="vp-methods">
                        <div
                            className={`vp-method-card ${paymentMethod === 'stripe' ? 'selected' : ''}`}
                            onClick={() => setPaymentMethod('stripe')}
                        >
                            <div className="vp-method-info">
                                <CreditCard size={22} />
                                <div>
                                    <h4>{t('Credit / Debit Card')}</h4>
                                    <p>{t('Visa, Mastercard, Amex — secured by Stripe')}</p>
                                </div>
                            </div>
                            <div className="vp-stripe-badges">
                                <span className="vp-badge">VISA</span>
                                <span className="vp-badge">MC</span>
                            </div>
                            <div className={`vp-radio ${paymentMethod === 'stripe' ? 'checked' : ''}`}></div>
                        </div>

                        <div
                            className={`vp-method-card ${paymentMethod === 'wallet' ? 'selected' : ''}`}
                            onClick={() => setPaymentMethod('wallet')}
                        >
                            <div className="vp-method-info">
                                <ShieldCheck size={22} color="#10b981" />
                                <div>
                                    <h4>{t('RoundBuy Wallet')}</h4>
                                    <p>{t('Use your account balance')}</p>
                                </div>
                            </div>
                            <div className={`vp-radio ${paymentMethod === 'wallet' ? 'checked' : ''}`}></div>
                        </div>
                    </div>
                </div>

                {/* Stripe card form */}
                {paymentMethod === 'stripe' && (
                    <div className="vp-section">
                        <h3 className="vp-section-title">{t('Card Details')}</h3>
                        {loadingConfig ? (
                            <div className="vp-loading-config">
                                <div className="ma-spinner" />
                                <p>{t('Loading payment form...')}</p>
                            </div>
                        ) : configError ? (
                            <div className="vp-error-banner">
                                <AlertCircle size={16} />
                                <p>{configError}</p>
                            </div>
                        ) : stripePromise ? (
                            <Elements stripe={stripePromise}>
                                <StripeCardForm
                                    total={total}
                                    currency={currency}
                                    cartData={cartData}
                                    onSuccess={handlePaymentSuccess}
                                />
                            </Elements>
                        ) : null}
                    </div>
                )}

                {/* Wallet warning */}
                {paymentMethod === 'wallet' && (
                    <div className="vp-section">
                        <div className="vp-wallet-warning">
                            <AlertCircle size={18} />
                            <p>{t('Wallet payments coming soon. Please use a card.')}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VisibilityPayment;

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useAuth } from '../../context/AuthContext';
import { Loader2, ArrowLeft, ShieldCheck, Lock } from 'lucide-react';
import subscriptionService from '../../services/subscriptionService';
import Button from '../../components/common/Button';
import './MembershipPayment.css';

const PaymentForm = ({ plan, email }) => {
    const stripe = useStripe();
    const elements = useElements();
    const navigate = useNavigate();
    const { setAuthData } = useAuth();
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!stripe || !elements) return;

        setLoading(true);
        setError(null);

        try {
            // 1. Create Payment Intent
            const intentRes = await subscriptionService.createPaymentIntent(
                plan.id, 
                plan.target_currency.code
            );

            if (!intentRes.success) {
                throw new Error(intentRes.message || 'Failed to create payment intent');
            }

            // 2. Confirm Payment with Card
            const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
                intentRes.data.client_secret,
                {
                    payment_method: {
                        card: elements.getElement(CardElement),
                        billing_details: {
                            email: email,
                        },
                    },
                }
            );

            if (stripeError) {
                throw new Error(stripeError.message);
            }

            if (paymentIntent.status === 'succeeded') {
                // 3. Finalize Purchase in Backend
                const purchaseRes = await subscriptionService.purchasePlan({
                    plan_id: plan.id,
                    currency_code: plan.target_currency.code,
                    payment_method_id: paymentIntent.payment_method,
                    auto_renew: true
                });

                if (purchaseRes.success) {
                    // Update user state with new subscription info
                    if (purchaseRes.data && purchaseRes.data.user) {
                        setAuthData(purchaseRes.data);
                    }
                    alert('Payment successful! Welcome to RoundBuy.');
                    navigate('/search');
                } else {
                    throw new Error(purchaseRes.message || 'Payment succeeded but subscription activation failed.');
                }
            }
        } catch (err) {
            console.error('Payment Error:', err);
            setError(err.message || 'An error occurred during payment.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="stripe-form">
            <div className="card-input-container">
                <CardElement 
                    options={{
                        style: {
                            base: {
                                fontSize: '16px',
                                color: '#424770',
                                '::placeholder': { color: '#aab7c4' },
                            },
                            invalid: { color: '#9e2146' },
                        },
                    }}
                />
            </div>
            
            {error && <div className="payment-error">{error}</div>}
            
            <div className="payment-security-note">
                <Lock size={14} />
                <span>Your payment is secured by Stripe SSL encryption</span>
            </div>

            <Button 
                type="submit" 
                variant="primary" 
                className="btn-full" 
                disabled={!stripe || loading}
                isLoading={loading}
                style={{ borderRadius: '24px', marginTop: '24px' }}
            >
                Pay {plan.target_currency.symbol}{plan.target_currency.total_price} Now
            </Button>
        </form>
    );
};

const MembershipPayment = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { plan, email } = location.state || {};
    
    const [stripePromise, setStripePromise] = useState(null);

    useEffect(() => {
        const initStripe = async () => {
            try {
                const res = await subscriptionService.getStripeConfig();
                if (res.success && res.data?.stripe_publishable_key) {
                    setStripePromise(loadStripe(res.data.stripe_publishable_key));
                } else {
                    // Fallback to env or alert
                    console.error('Stripe config not found');
                }
            } catch (err) {
                console.error('Failed to init stripe', err);
            }
        };
        initStripe();
    }, []);

    if (!plan) return <div>Invalid plan data</div>;

    return (
        <div className="payment-page-container">
            <header className="payment-header">
                <button onClick={() => navigate(-1)} className="back-btn">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="header-title">Payment</h1>
            </header>

            <div className="payment-content">
                <div className="order-summary">
                    <div className="plan-badge" style={{ backgroundColor: plan.color }}>
                        {plan.name}
                    </div>
                    <h2 className="summary-title">Membership Subscription</h2>
                    <p className="summary-details">{plan.name} plan subscription for {plan.duration_days} days.</p>
                    
                    <div className="price-row">
                        <span>Subtotal</span>
                        <span>{plan.target_currency.symbol}{plan.target_currency.price}</span>
                    </div>
                    <div className="price-row">
                        <span>Tax ({plan.target_currency.tax_rate}%)</span>
                        <span>{plan.target_currency.symbol}{plan.target_currency.tax_amount}</span>
                    </div>
                    <div className="price-total">
                        <span>Total Amount</span>
                        <span>{plan.target_currency.symbol}{plan.target_currency.total_price}</span>
                    </div>
                </div>

                <div className="payment-method-section">
                    <h3 className="section-title">Card Details</h3>
                    {stripePromise ? (
                        <Elements stripe={stripePromise}>
                            <PaymentForm plan={plan} email={email} />
                        </Elements>
                    ) : (
                        <div className="loading-stripe">
                            <Loader2 className="spinning" />
                            <span>Loading secure payment...</span>
                        </div>
                    )}
                </div>
            </div>

            <footer className="payment-footer">
                <div className="protection-badge">
                    <ShieldCheck size={20} color="#34c759" />
                    <span>Buyer Protection Enabled</span>
                </div>
                <p className="footer-copyright">© 2020-2026 RoundBuy Inc ®</p>
            </footer>
        </div>
    );
};

export default MembershipPayment;

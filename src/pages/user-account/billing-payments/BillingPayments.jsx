import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../../context/TranslationContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { CreditCard, Plus, Trash2, Check, ArrowLeft, ShoppingBag, Loader, Lock, Globe } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import api from '../../../services/api';
import quickCheckoutService from '../../../services/quickCheckoutService';
import './BillingPayments.css';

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

// --- Stripe / Mock Combined Form Sub-Component ---
const AddCardForm = ({ isMock, publishableKey, onCardAdded, onCancel }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { t } = useTranslation();

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [saveCardFuture, setSaveCardFuture] = useState(true);

  // Mock Form State
  const [mockCard, setMockCard] = useState({
    cardNumber: '',
    expiryDate: '',
    cvc: '',
    country: 'United Kingdom',
    zip: '',
  });

  const handleMockSubmit = async (e) => {
    e.preventDefault();
    if (!mockCard.cardNumber || !mockCard.expiryDate || !mockCard.cvc) {
      setErrorMsg(t('account.fill_card_details', 'Please fill in all card details.'));
      return;
    }
    setSubmitting(true);
    setErrorMsg('');

    try {
      const mockId = `pm_mock_${Math.random().toString(36).substr(2, 9)}`;
      await quickCheckoutService.savePaymentMethod({
        paymentMethodId: mockId,
        lastFour: mockCard.cardNumber.slice(-4),
        cardBrand: 'visa',
        expiryMonth: mockCard.expiryDate.split('/')[0] || '12',
        expiryYear: mockCard.expiryDate.split('/')[1] || '27',
        isDefault: saveCardFuture ? 1 : 0
      });
      onCardAdded();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save mock card');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStripeSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setSubmitting(true);
    setErrorMsg('');

    const cardNumberElement = elements.getElement(CardNumberElement);

    try {
      const zipCode = document.getElementById('bp-zip-input')?.value || '';
      const countryCode = document.getElementById('bp-country-select')?.value === 'United Kingdom' ? 'GB' : 'US';

      const { error, paymentMethod } = await stripe.createPaymentMethod({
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
        setErrorMsg(error.message);
        setSubmitting(false);
        return;
      }

      await quickCheckoutService.savePaymentMethod({
        paymentMethodId: paymentMethod.id,
        lastFour: paymentMethod.card.last4,
        cardBrand: paymentMethod.card.brand,
        expiryMonth: paymentMethod.card.exp_month,
        expiryYear: paymentMethod.card.exp_year,
        isDefault: saveCardFuture ? 1 : 0
      });

      onCardAdded();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save card. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={isMock ? handleMockSubmit : handleStripeSubmit} className="bp-form">
      {errorMsg && <div className="bp-error-banner">{errorMsg}</div>}

      {isMock ? (
        <>
          <div className="bp-form-group">
            <label>{t('account.card_number', 'Card number')}</label>
            <div className="bp-input-wrapper">
              <input
                type="text"
                className="bp-input"
                placeholder="4111 2222 3333 4444"
                value={mockCard.cardNumber}
                onChange={(e) => setMockCard({ ...mockCard, cardNumber: e.target.value })}
                maxLength={19}
                id="bp-mock-card-number"
              />
              <CreditCard size={20} className="bp-input-icon" />
            </div>
          </div>

          <div className="bp-row-inputs">
            <div className="bp-form-group bp-half">
              <label>{t('account.expiry', 'Expiry date')}</label>
              <input
                type="text"
                className="bp-input"
                placeholder="MM/YY"
                value={mockCard.expiryDate}
                onChange={(e) => setMockCard({ ...mockCard, expiryDate: e.target.value })}
                maxLength={5}
                id="bp-mock-card-expiry"
              />
            </div>
            <div className="bp-form-group bp-half">
              <label>{t('account.cvc', 'CVC')}</label>
              <input
                type="text"
                className="bp-input"
                placeholder="CVC"
                value={mockCard.cvc}
                onChange={(e) => setMockCard({ ...mockCard, cvc: e.target.value })}
                maxLength={4}
                id="bp-mock-card-cvc"
              />
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="bp-form-group">
            <label>{t('account.card_number', 'Card number')}</label>
            <div className="bp-stripe-input-container">
              <CardNumberElement options={CARD_ELEMENT_OPTIONS} />
            </div>
          </div>

          <div className="bp-row-inputs">
            <div className="bp-form-group bp-half">
              <label>{t('account.expiry', 'Expiry date')}</label>
              <div className="bp-stripe-input-container">
                <CardExpiryElement options={CARD_ELEMENT_OPTIONS} />
              </div>
            </div>
            <div className="bp-form-group bp-half">
              <label>{t('account.cvc', 'CVC')}</label>
              <div className="bp-stripe-input-container">
                <CardCvcElement options={CARD_ELEMENT_OPTIONS} />
              </div>
            </div>
          </div>
        </>
      )}

      <div className="bp-form-group">
        <label>{t('account.country_region', 'Country or region')}</label>
        <select
          id="bp-country-select"
          className="bp-input select-arrow"
          value={isMock ? mockCard.country : undefined}
          onChange={isMock ? (e) => setMockCard({ ...mockCard, country: e.target.value }) : undefined}
        >
          <option value="United Kingdom">United Kingdom</option>
          <option value="United States">United States</option>
          <option value="Canada">Canada</option>
          <option value="Australia">Australia</option>
        </select>
      </div>

      <div className="bp-form-group">
        <label>{t('account.zip', 'ZIP / Postcode')}</label>
        <input
          id="bp-zip-input"
          type="text"
          className="bp-input"
          placeholder="Enter postcode"
          value={isMock ? mockCard.zip : undefined}
          onChange={isMock ? (e) => setMockCard({ ...mockCard, zip: e.target.value }) : undefined}
        />
      </div>

      <label className="bp-checkbox-wrapper">
        <div className={`bp-checkbox ${saveCardFuture ? 'checked' : ''}`}>
          {saveCardFuture && <Check size={14} color="#fff" strokeWidth={3} />}
        </div>
        <input
          type="checkbox"
          hidden
          checked={saveCardFuture}
          onChange={() => setSaveCardFuture(!saveCardFuture)}
        />
        <span>{t('account.save_for_future', 'Save for future RoundBuy payments')}</span>
      </label>

      <div className="bp-form-actions">
        <button type="button" className="bp-btn-outline" onClick={onCancel} disabled={submitting}>
          {t('common.cancel', 'Cancel')}
        </button>
        <button type="submit" className="bp-btn-primary" disabled={submitting || (!isMock && (!stripe || !elements))}>
          {submitting ? t('common.saving', 'Saving...') : t('common.save', 'Save Card')}
        </button>
      </div>
    </form>
  );
};

// --- Main BillingPayments Page Component ---
const BillingPayments = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { returnAfterPayment, returnTo, notice } = location.state || {};

  const [savedCards, setSavedCards] = useState([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [showAddCard, setShowAddCard] = useState(!!returnAfterPayment);

  // Stripe load states
  const [publishableKey, setPublishableKey] = useState(null);
  const [stripePromise, setStripePromise] = useState(null);

  const fetchCards = async () => {
    setLoadingCards(true);
    try {
      const res = await quickCheckoutService.getPaymentMethods();
      if (res.success && res.data.payment_methods) {
        setSavedCards(res.data.payment_methods);
      }
    } catch (err) {
      console.error('Error fetching cards:', err);
    } finally {
      setLoadingCards(false);
    }
  };

  useEffect(() => {
    fetchCards();

    // Fetch Stripe config containing publishable key
    const fetchStripeConfig = async () => {
      try {
        const res = await api.get('/checkout/config');
        if (res.data && res.data.success && res.data.data.stripePublishableKey) {
          const key = res.data.data.stripePublishableKey;
          setPublishableKey(key);
          if (key && !key.includes('dummy')) {
            setStripePromise(loadStripe(key));
          }
        }
      } catch (err) {
        console.error('Failed to load Stripe config:', err);
      }
    };
    fetchStripeConfig();
  }, []);

  const handleRemoveCard = async (cardId) => {
    if (window.confirm(t('account.confirm_remove_card', 'Are you sure you want to remove this card?'))) {
      try {
        const res = await quickCheckoutService.deletePaymentMethod(cardId);
        if (res.success) {
          setSavedCards(savedCards.filter(card => card.id !== cardId));
        }
      } catch (err) {
        alert(err.message || 'Failed to remove card.');
      }
    }
  };

  const handleSetDefault = async (cardId) => {
    try {
      const res = await quickCheckoutService.setDefaultPaymentMethod(cardId);
      if (res.success) {
        setSavedCards(savedCards.map(c => ({
          ...c,
          is_default: c.id === cardId ? 1 : 0
        })));
      }
    } catch (err) {
      alert(err.message || 'Failed to set card as default.');
    }
  };

  const handleCardAdded = () => {
    setShowAddCard(false);
    fetchCards();
    alert(t('account.card_added_success', 'Card processed and saved successfully.'));
    if (returnAfterPayment && returnTo) {
      navigate(returnTo);
    }
  };

  const isMock = !publishableKey || publishableKey.includes('dummy');

  // Format card brand display name
  const getCardBrandName = (brand) => {
    if (!brand) return 'Card';
    const b = brand.toLowerCase();
    if (b === 'visa') return 'Visa';
    if (b === 'mastercard') return 'Mastercard';
    if (b === 'amex') return 'American Express';
    return brand.charAt(0).toUpperCase() + brand.slice(1);
  };

  return (
    <div className="bp-outer-wrap">
      <div className="bp-container">
        {/* Return-to-purchase banner */}
        {returnAfterPayment && (
          <div className="bp-return-banner animate-fade-in" style={{ borderLeft: '4px solid #0284c7' }}>
            <ShoppingBag size={16} />
            <span>{notice || t('account.add_payment_card_to_complete', 'Add a payment card below to complete your purchase.')}</span>
            {returnTo && (
              <button className="bp-return-back" onClick={() => navigate(returnTo)}>
                <ArrowLeft size={14} /> Back to product
              </button>
            )}
          </div>
        )}

        {showAddCard ? (
          <div className="bp-section-card animate-fade-in">
            <div className="bp-header-flex">
              <div>
                <h3 className="bp-section-title">{t('account.choose_payment', 'Add a Card')}</h3>
                <p className="bp-subtitle">{isMock ? 'Mock Card Mode (Development fallback active)' : 'Pay securely with Stripe'}</p>
              </div>
              <button className="bp-cancel-btn" onClick={() => setShowAddCard(false)}>{t('common.cancel', 'Cancel')}</button>
            </div>

            <div className="bp-secure-badge">
              <Lock size={14} />
              <span>Stripe Secure, 256-bit SSL encrypted</span>
            </div>

            {isMock ? (
              <AddCardForm
                isMock={true}
                onCardAdded={handleCardAdded}
                onCancel={() => setShowAddCard(false)}
              />
            ) : (
              stripePromise ? (
                <Elements stripe={stripePromise}>
                  <AddCardForm
                    isMock={false}
                    publishableKey={publishableKey}
                    onCardAdded={handleCardAdded}
                    onCancel={() => setShowAddCard(false)}
                  />
                </Elements>
              ) : (
                <div className="bp-loading-box">
                  <Loader className="bp-spinner" size={24} />
                  <span>Loading Stripe Elements...</span>
                </div>
              )
            )}
          </div>
        ) : (
          <div className="bp-section-card animate-fade-in">
            <div className="bp-header-flex align-center">
              <div>
                <h3 className="bp-section-title">{t('account.my_payment_method', 'My Payment Methods')}</h3>
                <p className="bp-subtitle">Manage cards stored on your account for 1-click purchases.</p>
              </div>
              {savedCards.length > 0 && (
                <button className="bp-btn-add-pill" onClick={() => setShowAddCard(true)}>
                  <Plus size={16} /> Add Card
                </button>
              )}
            </div>

            {loadingCards ? (
              <div className="bp-loading-box">
                <Loader className="bp-spinner" size={32} />
                <span>Fetching payment methods...</span>
              </div>
            ) : savedCards.length === 0 ? (
              <div className="bp-empty-state">
                <div className="bp-empty-icon">
                  <CreditCard size={32} color="var(--primary)" />
                </div>
                <h4>{t('account.no_cards', "No Saved Cards")}</h4>
                <p>Add a payment card to your account for fast, secure checkout.</p>
                <button className="bp-btn-primary mt-16" onClick={() => setShowAddCard(true)}>
                  <Plus size={18} />
                  {t('account.add_new_card', 'Add New Card')}
                </button>
              </div>
            ) : (
              <div className="bp-cards-list">
                {savedCards.map(card => (
                  <div key={card.id} className={`bp-saved-card ${card.is_default ? 'default-card-glow' : ''}`}>
                    {card.is_default ? (
                      <div className="default-indicator-pill">
                        <Check size={12} strokeWidth={3} /> {t('common.default', 'Default')}
                      </div>
                    ) : (
                      <button className="set-default-btn" onClick={() => handleSetDefault(card.id)}>
                        Set Default
                      </button>
                    )}

                    <div className="bp-card-top">
                      <div className="card-logo-box">
                        <CreditCard size={24} color="#6366f1" />
                        <span className="card-brand-label">{getCardBrandName(card.card_brand)}</span>
                      </div>
                      <button className="bp-btn-remove" onClick={() => handleRemoveCard(card.id)} title="Remove Card">
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="bp-card-mid">
                      <div className="bp-card-dots-wrap">
                        <span className="bp-card-dots">•••• •••• ••••</span>
                        <span className="bp-card-last4">{card.last_four}</span>
                      </div>
                    </div>

                    <div className="bp-card-bottom">
                      <div className="bp-card-meta">
                        <div className="bp-card-expiry-label">Expires</div>
                        <div className="bp-card-expiry-value">{String(card.expiry_month).padStart(2, '0')}/{String(card.expiry_year).slice(-2)}</div>
                      </div>
                    </div>
                  </div>
                ))}

                <button className="bp-btn-add-outline" onClick={() => setShowAddCard(true)}>
                  <Plus size={18} />
                  {t('account.add_new_card', 'Add Another Card')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BillingPayments;

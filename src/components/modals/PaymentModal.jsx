import React from 'react';
import { X, CreditCard, Lock } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import {
  CardElement,
  Elements,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import './PaymentModal.css';

// Using a demo Stripe public key (pk_test_...)
const stripePromise = loadStripe('pk_test_51I1f8fL1S0vG8mXUv8j2p7zR8O2y1u9I0O0O0O0O0O0O0O0O0O0O0O0O0O0O0');

const CheckoutForm = ({ onCancel, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) return;

    const cardElement = elements.getElement(CardElement);
    const { error, paymentMethod } = await stripe.createPaymentMethod({
      type: 'card',
      card: cardElement,
    });

    if (error) {
      alert(error.message);
    } else {
      onSuccess({
        id: paymentMethod.id,
        brand: paymentMethod.card.brand,
        last4: paymentMethod.card.last4,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="payment-form">
      <div className="modal-header">
        <div className="header-title">
          <CreditCard size={20} />
          <h3>Add Credit or Debit Card</h3>
        </div>
        <button type="button" className="close-btn" onClick={onCancel}>
          <X size={20} />
        </button>
      </div>

      <div className="modal-body">
        <p className="modal-subtitle">Pay securely with Stripe. Your details are never stored on our servers.</p>
        
        <div className="card-input-container">
          <CardElement 
            options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: '#111827',
                  '::placeholder': {
                    color: '#9ca3af',
                  },
                },
              },
            }}
          />
        </div>

        <div className="save-card-option">
          <input type="checkbox" id="save-card" />
          <label htmlFor="save-card">Save card for future payments</label>
        </div>
      </div>

      <div className="modal-footer">
        <div className="secure-info">
          <Lock size={14} />
          <span>Secure Encrypted Payment</span>
        </div>
        <div className="modal-actions">
          <button type="button" className="cancel-footer-btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="add-card-btn" disabled={!stripe}>
            Add Card
          </button>
        </div>
      </div>
    </form>
  );
};

const PaymentModal = ({ isOpen, onCancel, onSuccess }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content payment-modal">
        <Elements stripe={stripePromise}>
          <CheckoutForm onCancel={onCancel} onSuccess={onSuccess} />
        </Elements>
      </div>
    </div>
  );
};

export default PaymentModal;

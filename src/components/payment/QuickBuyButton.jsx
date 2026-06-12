/**
 * QuickBuyButton — Instant Silent Buy (Option A)
 *
 * Flow:
 *   1. User clicks "Buy"
 *   2. If no card → redirect to /account/billing (set card first)
 *   3. If card exists → show tiny "Processing…" spinner on button
 *   4. Charge happens silently in background
 *   5. On success → premium toast slides in from bottom:
 *       ✅ You bought it! | Item | Total | [Cancel Order — X:XX]
 *   6. Cancel button visible for the cancellation window duration
 *
 * No overlay. No confirm step. Just instant.
 */
import React, { useState, useEffect, useRef } from 'react';
import { ShoppingBag, CheckCircle2, AlertTriangle, RotateCcw, Clock, Loader, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import quickCheckoutService from '../../services/quickCheckoutService';
import './QuickBuyButton.css';

/* ─────────────────────────── helpers ─────────────────────────────── */
function fmt(n) {
  return `£${parseFloat(n || 0).toFixed(2)}`;
}

/* ─────────────────────────── Purchase Toast ───────────────────────── */
/**
 * Renders a fixed toast at the bottom of the viewport.
 * Parent passes it in as a portal-like element; we render it at this level
 * since React portals aren't needed for fixed positioning.
 */
const PurchaseToast = ({ 
  result, 
  onCancel, 
  onDismiss, 
  cancelPhase, 
  cancelSecsLeft, 
  cancelError, 
  onSchedule,
  itemImage,
  sellerName,
  fees
}) => {
  const formatCountdown = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const getFullImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
    return `${apiUrl}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
  };

  return (
    <div className="qb-toast" role="alert" aria-live="polite">
      {/* Dismiss */}
      <button className="qb-toast-dismiss" onClick={onDismiss} aria-label="Dismiss">
        <X size={16} />
      </button>

      {/* Left: icon */}
      <div className="qb-toast-icon-wrap">
        <CheckCircle2 className="qb-toast-check" size={32} />
      </div>

      {/* Centre: info */}
      <div className="qb-toast-body">
        <div className="qb-toast-header-row">
          <CheckCircle2 className="qb-toast-check-mini" size={16} />
          <span className="qb-toast-status-badge">Success</span>
        </div>
        <div className="qb-toast-title">Purchase Confirmed! 🎉</div>

        {/* Product Details Section */}
        <div className="qb-toast-product-details">
          {itemImage && (
            <img src={getFullImageUrl(itemImage)} alt={result.item_title} className="qb-toast-thumb" />
          )}
          <div className="qb-toast-meta">
            <div className="qb-toast-item-name">{result.item_title}</div>
            <div className="qb-toast-seller">Seller: <strong>{sellerName}</strong></div>
          </div>
        </div>

        {/* Fees Breakdown Grid */}
        <div className="qb-toast-details-grid">
          <div className="qb-toast-detail-row">
            <span>Item Price</span>
            <span>{fmt(fees?.item_price || result.total_amount)}</span>
          </div>
          {fees?.buyer_fee_fixed > 0 && (
            <div className="qb-toast-detail-row">
              <span>RoundBuy Fee</span>
              <span>{fmt(fees.buyer_fee_fixed + (fees.item_value_fee || 0))}</span>
            </div>
          )}
          <div className="qb-toast-detail-row qb-toast-detail-row--total">
            <span>Total Charged</span>
            <span>{fmt(result.total_amount)}</span>
          </div>
        </div>

        {cancelSecsLeft > 0 && cancelPhase !== 'done' ? (
          <div className="qb-toast-cancel-row">
            <span className="qb-toast-countdown">
              <Clock size={12} />
              Cancel within <strong>{formatCountdown(cancelSecsLeft)}</strong>
            </span>
            <button
              id={`qb-cancel-btn-${result.quick_order_id}`}
              className="qb-toast-cancel-btn"
              onClick={onCancel}
              disabled={cancelPhase === 'cancelling'}
            >
              {cancelPhase === 'cancelling'
                ? <><Loader className="qb-spin-sm" size={12} /> Cancelling…</>
                : <><RotateCcw size={12} /> Cancel</>}
            </button>
          </div>
        ) : cancelPhase === 'done' ? (
          <div className="qb-toast-cancelled">Order cancelled · refund on the way</div>
        ) : (
          <div className="qb-toast-window-closed">Cancellation window closed</div>
        )}
        {cancelError && <div className="qb-toast-cancel-error">{cancelError}</div>}

        {cancelPhase !== 'done' && (
          <div className="qb-toast-schedule-wrap">
            <button
              className="qb-toast-schedule-btn"
              onClick={onSchedule}
            >
              📅 Schedule Pick up
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ─────────────────────────── Error Toast ──────────────────────────── */
const ErrorToast = ({ message, onDismiss }) => (
  <div className="qb-toast qb-toast--error" role="alert">
    <button className="qb-toast-dismiss" onClick={onDismiss} aria-label="Dismiss">
      <X size={16} />
    </button>
    <div className="qb-toast-icon-wrap">
      <AlertTriangle className="qb-toast-err-icon" size={28} />
    </div>
    <div className="qb-toast-body">
      <div className="qb-toast-title">Purchase failed</div>
      <div className="qb-toast-item">{message}</div>
    </div>
  </div>
);

/* ─────────────────────────── Main component ───────────────────────── */
const QuickBuyButton = ({ advertisementId, sellerUserId, buttonLabel = 'Buy', onSuccess, isSold = false }) => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  // Button state
  const [buyState, setBuyState] = useState('idle'); // 'idle' | 'checking' | 'processing'

  // Toast state
  const [toast, setToast] = useState(null); // null | { type: 'success'|'error', ... }
  const [itemConfig, setItemConfig] = useState(null);
  const [cancelSecsLeft, setCancelSecsLeft] = useState(0);
  const [cancelPhase, setCancelPhase] = useState('idle'); // 'idle' | 'cancelling' | 'done'
  const [cancelError, setCancelError] = useState('');
  const timerRef = useRef(null);

  /* ── Cleanup on unmount ── */
  useEffect(() => {
    return () => clearInterval(timerRef.current);
  }, []);

  /* ── Start cancel countdown ── */
  const startCountdown = (orderResult) => {
    const expiresAt = new Date(orderResult.cancellation_window_expires_at);
    const startSecs = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
    setCancelSecsLeft(startSecs);
    setCancelPhase('idle');
    setCancelError('');

    timerRef.current = setInterval(() => {
      setCancelSecsLeft(s => {
        if (s <= 1) { clearInterval(timerRef.current); return 0; }
        return s - 1;
      });
    }, 1000);
  };

  /* ── Main buy handler ── */
  const handleBuy = async () => {
    if (!advertisementId) return;
    if (!isAuthenticated) { navigate('/login'); return; }

    // Prevent buying own item
    if (user?.id && sellerUserId && String(user.id) === String(sellerUserId)) {
      setToast({ type: 'error', message: 'You cannot buy your own item.' });
      return;
    }

    setBuyState('checking');
    setToast(null);
    clearInterval(timerRef.current);

    try {
      // Step 1: Check if user has a default card (fast endpoint)
      const configRes = await quickCheckoutService.getQuickConfig(advertisementId);

      if (!configRes.success) {
        setBuyState('idle');
        setToast({ type: 'error', message: configRes.message || 'Could not load item.' });
        return;
      }

      setItemConfig(configRes.data);

      // No card saved → send to billing to add one
      if (!configRes.data?.default_payment_method) {
        setBuyState('idle');
        navigate('/account/billing', {
          state: {
            advertisementId,
            returnAfterPayment: true,
            returnTo: window.location.pathname,
            notice: 'Please add a payment card to enable instant buying.'
          }
        });
        return;
      }

      // Step 2: Instant charge — no confirm step
      setBuyState('processing');
      const buyRes = await quickCheckoutService.quickBuy(advertisementId, 'pickup');

      if (buyRes.success) {
        const orderResult = buyRes.data;
        setBuyState('idle');

        // Show success toast
        setToast({ type: 'success', result: orderResult });
        startCountdown(orderResult);

        if (onSuccess) onSuccess();
      } else {
        setBuyState('idle');
        setToast({ type: 'error', message: buyRes.message || 'Payment failed. Please try again.' });
      }
    } catch (err) {
      setBuyState('idle');
      const msg = err?.response?.data?.message || err?.message || 'Payment failed. Please check your card.';
      setToast({ type: 'error', message: msg });
    }
  };

  /* ── Cancel order ── */
  const handleCancel = async () => {
    if (!toast?.result?.quick_order_id || cancelSecsLeft <= 0) return;
    setCancelPhase('cancelling');
    try {
      const res = await quickCheckoutService.cancelOrder(toast.result.quick_order_id);
      if (res.success) {
        clearInterval(timerRef.current);
        setCancelPhase('done');
        if (onSuccess) onSuccess();
      } else {
        setCancelError(res.message || 'Cancellation failed.');
        setCancelPhase('idle');
      }
    } catch (err) {
      setCancelError(err?.response?.data?.message || 'Cancellation failed. Please try again.');
      setCancelPhase('idle');
    }
  };

  /* ── Dismiss toast ── */
  const handleDismiss = () => {
    clearInterval(timerRef.current);
    setToast(null);
    setCancelPhase('idle');
    setCancelError('');
    setCancelSecsLeft(0);
  };

  /* ── Schedule Pick up Navigate ── */
  const handleScheduleNavigate = () => {
    if (toast?.result) {
      navigate(`/schedule/quick`, {
        state: {
          advertisementId: advertisementId,
          offerId: 1,
          role: 'buying',
          otherUserName: itemConfig?.item?.seller_name || 'Seller',
          offerAmount: toast.result.total_amount,
          itemImage: itemConfig?.item?.image,
          title: toast.result.item_title
        }
      });
      handleDismiss();
    }
  };

  /* ── Button label ── */
  const isLoading = buyState === 'checking' || buyState === 'processing';
  const label = buyState === 'checking'
    ? 'Checking…'
    : buyState === 'processing'
    ? 'Buying…'
    : buttonLabel;

  return (
    <>
      {/* ── Trigger Button ── */}
      {isSold && buyState === 'idle' ? (
        <button
          className="qb-trigger-btn qb-trigger-btn--sold"
          disabled
        >
          Sold
        </button>
      ) : (
        <button
          id={`quick-buy-btn-${advertisementId}`}
          className={`qb-trigger-btn ${isLoading ? 'qb-trigger-btn--loading' : ''}`}
          onClick={handleBuy}
          disabled={isLoading || !advertisementId}
          title={!advertisementId ? 'Product not available' : undefined}
        >
          {isLoading
            ? <Loader className="qb-spin-sm" size={16} />
            : <ShoppingBag size={16} />
          }
          {label}
        </button>
      )}

      {/* ── Toast Notifications (fixed, bottom of screen) ── */}
      {toast?.type === 'success' && (
        <PurchaseToast
          result={toast.result}
          onCancel={handleCancel}
          onDismiss={handleDismiss}
          cancelPhase={cancelPhase}
          cancelSecsLeft={cancelSecsLeft}
          cancelError={cancelError}
          onSchedule={handleScheduleNavigate}
          itemImage={itemConfig?.item?.image}
          sellerName={itemConfig?.item?.seller_name || 'Seller'}
          fees={itemConfig?.fees}
        />
      )}
      {toast?.type === 'error' && (
        <ErrorToast
          message={toast.message}
          onDismiss={handleDismiss}
        />
      )}
    </>
  );
};

export default QuickBuyButton;

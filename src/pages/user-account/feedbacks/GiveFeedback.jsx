import React, { useState, useEffect, useCallback } from 'react';
import { Star, CheckCircle, Loader2, ChevronRight, Send, AlertCircle } from 'lucide-react';
import { useTranslation } from '../../../context/TranslationContext';
import feedbackService from '../../../services/feedbackService';
import './Feedbacks.css';

const StarRatingInput = ({ rating, onChange }) => (
    <div className="fb-stars-input">
        {[1, 2, 3, 4, 5].map(i => (
            <button
                key={i}
                className={`fb-star-btn ${i <= rating ? 'filled' : ''}`}
                onClick={() => onChange(i)}
                type="button"
            >
                <Star size={32} fill={i <= rating ? '#facc15' : 'none'} color={i <= rating ? '#facc15' : '#d1d5db'} />
            </button>
        ))}
    </div>
);

const GiveFeedback = () => {
    const { t } = useTranslation();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedItem, setSelectedItem] = useState(null);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const response = await feedbackService.getGiveFeedbackList();
            if (response.success) {
                setItems(response.data || []);
            }
        } catch (err) {
            console.error('Error fetching give feedback list:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSubmit = async () => {
        if (rating === 0) {
            setError(t('Please select a rating'));
            return;
        }

        try {
            setSubmitting(true);
            setError(null);
            const response = await feedbackService.submitFeedback({
                advertisementId: selectedItem.advertisement_id,
                rating,
                comment
            });

            if (response.success) {
                // Remove item from list and reset state
                setItems(prev => prev.filter(i => i.advertisement_id !== selectedItem.advertisement_id));
                setSelectedItem(null);
                setRating(0);
                setComment('');
                alert(t('Feedback submitted successfully!'));
            } else {
                setError(response.message || t('Failed to submit feedback'));
            }
        } catch (err) {
            console.error('Submit feedback error:', err);
            setError(t('An error occurred while submitting'));
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="fb-loading-full"><Loader2 size={32} className="ma-spin" /></div>;

    if (selectedItem) {
        return (
            <div className="give-fb-form-container">
                <button className="gf-back-btn" onClick={() => { setSelectedItem(null); setRating(0); setComment(''); setError(null); }}>
                    <ChevronRight size={20} style={{ transform: 'rotate(180deg)' }} />
                    <span>{t('Back to list')}</span>
                </button>
                
                <div className="gf-form-header">
                    <h4>{t('Rate your experience')}</h4>
                    <p className="gf-item-title">{selectedItem.advertisement?.title}</p>
                </div>

                <div className="gf-form-body">
                    <div className="gf-rating-section">
                        <p className="gf-section-lbl">{t('How would you rate this transaction?')}</p>
                        <StarRatingInput rating={rating} onChange={(val) => { setRating(val); setError(null); }} />
                    </div>

                    <div className="gf-comment-section">
                        <p className="gf-section-lbl">{t('Tell us more (Optional)')}</p>
                        <textarea 
                            className="gf-textarea" 
                            placeholder={t('Share your thoughts about the seller/buyer and the item...')}
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            maxLength={500}
                        />
                        <div className="gf-char-count">{comment.length}/500</div>
                    </div>

                    {error && (
                        <div className="gf-error">
                            <AlertCircle size={16} />
                            <span>{error}</span>
                        </div>
                    )}

                    <button 
                        className="gf-submit-btn" 
                        onClick={handleSubmit} 
                        disabled={submitting}
                    >
                        {submitting ? <Loader2 size={20} className="ma-spin" /> : <><Send size={18} /> {t('Submit Feedback')}</>}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="give-feedback-page">
            <h3 className="gf-title">{t('Pending Feedbacks')}</h3>
            <p className="gf-subtitle">{t('Review your recent completed deals')}</p>

            {items.length > 0 ? (
                <div className="gf-list">
                    {items.map((item, idx) => (
                        <div key={item.advertisement_id || idx} className="gf-item-card" onClick={() => setSelectedItem(item)}>
                            <div className="gf-item-img">
                                {item.advertisement?.images?.[0] ? (
                                    <img src={item.advertisement.images[0]} alt="" />
                                ) : (
                                    <div className="gf-img-placeholder"><Star size={24} color="#d1d5db" /></div>
                                )}
                            </div>
                            <div className="gf-item-content">
                                <div className="gf-item-type">
                                    <span className={`badge-type ${item.type === 'buyer' ? 'buyer' : 'seller'}`}>
                                        {item.type === 'buyer' ? t('Bought') : t('Sold')}
                                    </span>
                                </div>
                                <h4 className="gf-item-name">{item.advertisement?.title || t('Item')}</h4>
                                <p className="gf-item-partner">
                                    {item.type === 'buyer' ? t('Seller') : t('Buyer')}: {item.partner_name || t('User')}
                                </p>
                            </div>
                            <button className="gf-rate-btn">
                                <span>{t('Rate')}</span>
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="gf-empty">
                    <CheckCircle size={64} color="#d1d5db" strokeWidth={1} />
                    <p>{t('Everything up to date! No pending feedbacks.')}</p>
                </div>
            )}
        </div>
    );
};

export default GiveFeedback;

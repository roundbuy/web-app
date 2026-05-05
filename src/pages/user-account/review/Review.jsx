import React, { useState } from 'react';
import { Star, Loader2, ExternalLink } from 'lucide-react';
import api from '../../../services/api';
import './Review.css';

const StarRating = ({ rating, onChange }) => (
    <div className="rv-stars">
        {[1, 2, 3, 4, 5].map(i => (
            <button
                key={i}
                type="button"
                className={`rv-star-btn ${i <= rating ? 'filled' : ''}`}
                onClick={() => onChange && onChange(i)}
            >
                <Star size={28} fill={i <= rating ? '#facc15' : 'none'} color={i <= rating ? '#facc15' : '#d1d5db'} />
            </button>
        ))}
    </div>
);

const ReviewForm = ({ type, title, subtitle, onSubmitted }) => {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!rating) { alert('Please select a rating.'); return; }
        setSubmitting(true);
        try {
            await api.post('/reviews', { type, rating, comment });
            setSubmitted(true);
            if (onSubmitted) onSubmitted();
        } catch (e) {
            alert('Failed to submit review. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (submitted) {
        return (
            <div className="rv-success">
                <Star size={48} fill="#facc15" color="#facc15" />
                <p>Thank you for your review!</p>
            </div>
        );
    }

    return (
        <form className="rv-form" onSubmit={handleSubmit}>
            <h4 className="rv-form-title">{title}</h4>
            <p className="rv-form-sub">{subtitle}</p>
            <StarRating rating={rating} onChange={setRating} />
            <textarea
                className="rv-textarea"
                placeholder="Write your review (optional)..."
                value={comment}
                onChange={e => setComment(e.target.value)}
                rows={4}
            />
            <button type="submit" className="rv-submit-btn" disabled={submitting}>
                {submitting ? <><Loader2 size={16} className="spin" /> Submitting...</> : 'Submit Review'}
            </button>
        </form>
    );
};

const Review = () => {
    const [activeType, setActiveType] = useState(null);

    return (
        <div className="rv-container">
            <h3 className="rv-heading">Review</h3>
            <p className="rv-desc">Share your feedback to help us improve RoundBuy.</p>

            {!activeType ? (
                <div className="rv-options">
                    <button className="rv-option-card" onClick={() => setActiveType('app')}>
                        <div className="rv-option-icon"><Star size={28} color="#001F5F" /></div>
                        <div className="rv-option-text">
                            <strong>Review the App</strong>
                            <span>Rate your RoundBuy app experience</span>
                        </div>
                        <ExternalLink size={18} color="#9ca3af" />
                    </button>

                    <button className="rv-option-card" onClick={() => setActiveType('site')}>
                        <div className="rv-option-icon"><Star size={28} color="#001F5F" /></div>
                        <div className="rv-option-text">
                            <strong>Review the Website</strong>
                            <span>Rate your RoundBuy website experience</span>
                        </div>
                        <ExternalLink size={18} color="#9ca3af" />
                    </button>
                </div>
            ) : (
                <>
                    <button className="rv-back" onClick={() => setActiveType(null)}>← Back</button>
                    <ReviewForm
                        type={activeType}
                        title={activeType === 'app' ? 'Review the App' : 'Review the Website'}
                        subtitle={activeType === 'app' ? 'How would you rate your overall app experience?' : 'How would you rate your overall website experience?'}
                        onSubmitted={() => setTimeout(() => setActiveType(null), 2000)}
                    />
                </>
            )}
        </div>
    );
};

export default Review;

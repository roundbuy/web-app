import React, { useState, useEffect, useCallback } from 'react';
import { Star, Clock, Loader2, RefreshCw, Filter, MessageCircle } from 'lucide-react';
import { useTranslation } from '../../../context/TranslationContext';
import feedbackService from '../../../services/feedbackService';
import './Feedbacks.css';

const StarRating = ({ rating }) => (
    <div className="fb-stars-static">
        {[1, 2, 3, 4, 5].map(i => (
            <Star 
                key={i} 
                size={14} 
                fill={i <= rating ? '#facc15' : 'none'} 
                color={i <= rating ? '#facc15' : '#d1d5db'} 
            />
        ))}
    </div>
);

const FeedbackStatus = () => {
    const { t } = useTranslation();
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('all'); // all, pending, approved

    const fetchData = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);
            
            setError(null);
            const response = await feedbackService.getFeedbackStatus();
            
            if (response.success) {
                setFeedbacks(response.data || []);
            } else {
                setError(t('Failed to load feedback status'));
            }
        } catch (err) {
            console.error('Error fetching feedback status:', err);
            setError(t('An error occurred'));
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [t]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const filteredFeedbacks = feedbacks.filter(fb => {
        if (filter === 'all') return true;
        if (filter === 'pending') return fb.status === 'pending';
        if (filter === 'approved') return fb.status === 'approved' || fb.status === 'published';
        return true;
    });

    return (
        <div className="feedback-status-page">
            <div className="fs-header-row">
                <h3 className="fs-title">{t('Feedback Status')}</h3>
                <div className="fs-header-actions">
                    <button 
                        className={`mf-btn-refresh ${refreshing ? 'spinning' : ''}`} 
                        onClick={() => fetchData(true)}
                        disabled={loading || refreshing}
                    >
                        <RefreshCw size={18} />
                    </button>
                </div>
            </div>

            <div className="fs-filters">
                <button className={`fs-filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>{t('All')}</button>
                <button className={`fs-filter-btn ${filter === 'pending' ? 'active' : ''}`} onClick={() => setFilter('pending')}>{t('Pending')}</button>
                <button className={`fs-filter-btn ${filter === 'approved' ? 'active' : ''}`} onClick={() => setFilter('approved')}>{t('Published')}</button>
            </div>

            <div className="fs-content">
                {loading && !refreshing ? (
                    <div className="ma-loading-state"><div className="ma-spinner"></div></div>
                ) : filteredFeedbacks.length > 0 ? (
                    <div className="fs-list">
                        {filteredFeedbacks.map((fb, idx) => (
                            <div key={fb.id || idx} className="fs-card">
                                <div className="fs-card-header">
                                    <div className="fs-recipient">
                                        <span className="fs-to-lbl">{t('To')}:</span>
                                        <span className="fs-recipient-name">{fb.receiver?.name || t('User')}</span>
                                    </div>
                                    <span className={`fs-status-badge ${fb.status || 'pending'}`}>
                                        {t(fb.status || 'pending')}
                                    </span>
                                </div>
                                <div className="fs-card-body">
                                    <StarRating rating={fb.rating || 0} />
                                    <p className="fs-comment">{fb.comment || t('No comment')}</p>
                                </div>
                                <div className="fs-card-footer">
                                    <span className="fs-date">{new Date(fb.created_at).toLocaleDateString()}</span>
                                    {fb.advertisement && (
                                        <span className="fs-prod-name">{fb.advertisement.title}</span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="fs-empty">
                        <Clock size={64} color="#d1d5db" strokeWidth={1} />
                        <p>{t('No feedbacks match your filter.')}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FeedbackStatus;

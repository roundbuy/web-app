import React, { useState, useEffect, useCallback } from 'react';
import { Star, MessageSquare, Loader2, RefreshCw, TrendingUp, TrendingDown, Minus } from 'lucide-react';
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

const MyFeedbacks = () => {
    const { t } = useTranslation();
    const [feedbacks, setFeedbacks] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);
            
            setError(null);
            const response = await feedbackService.getMyFeedbacks(50, 0);
            
            if (response.success) {
                setFeedbacks(response.data?.feedbacks || []);
                setStats(response.data?.stats || null);
            } else {
                setError(response.message || t('Failed to load feedbacks'));
            }
        } catch (err) {
            console.error('Error fetching my feedbacks:', err);
            setError(t('An error occurred'));
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [t]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return (
        <div className="my-feedbacks-page">
            <div className="mf-header-row">
                <h3 className="mf-section-title">{t('My Feedbacks')}</h3>
                <button 
                    className={`mf-btn-refresh ${refreshing ? 'spinning' : ''}`} 
                    onClick={() => fetchData(true)}
                    disabled={loading || refreshing}
                >
                    <RefreshCw size={18} />
                </button>
            </div>

            {stats && (
                <div className="mf-stats-container">
                    <div className="mf-stat-card main">
                        <div className="mf-main-rating">
                            <span className="mf-rating-val">{parseFloat(stats.averageRating || 0).toFixed(1)}</span>
                            <div className="mf-main-stars">
                                <StarRating rating={Math.round(stats.averageRating || 0)} />
                                <span className="mf-total-count">({stats.totalFeedbacks} {t('Feedbacks')})</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="mf-stats-grid">
                        <div className="mf-stat-mini positive">
                            <TrendingUp size={16} />
                            <div className="mf-mini-text">
                                <span className="mf-mini-val">{stats.positivePercentage}%</span>
                                <span className="mf-mini-lbl">{t('Positive')}</span>
                            </div>
                        </div>
                        <div className="mf-stat-mini neutral">
                            <Minus size={16} />
                            <div className="mf-mini-text">
                                <span className="mf-mini-val">{stats.neutralPercentage}%</span>
                                <span className="mf-mini-lbl">{t('Neutral')}</span>
                            </div>
                        </div>
                        <div className="mf-stat-mini negative">
                            <TrendingDown size={16} />
                            <div className="mf-mini-text">
                                <span className="mf-mini-val">{stats.negativePercentage}%</span>
                                <span className="mf-mini-lbl">{t('Negative')}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="mf-list-section">
                {loading && !refreshing ? (
                    <div className="ma-loading-state"><div className="ma-spinner"></div></div>
                ) : feedbacks.length > 0 ? (
                    <div className="mf-list">
                        {feedbacks.map((fb, idx) => (
                            <div key={fb.id || idx} className="mf-card">
                                <div className="mf-card-header">
                                    <div className="mf-user-info">
                                        <div className="mf-avatar">
                                            {(fb.reviewer?.name || 'U')[0].toUpperCase()}
                                        </div>
                                        <div className="mf-user-text">
                                            <h4 className="mf-username">{fb.reviewer?.name || t('User')}</h4>
                                            <p className="mf-date">{new Date(fb.createdAt || fb.created_at).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <StarRating rating={fb.rating || 0} />
                                </div>
                                <p className="mf-comment">{fb.comment}</p>
                                {fb.advertisement && (
                                    <div className="mf-product-link">
                                        <span className="mf-prod-lbl">{t('Item')}:</span>
                                        <span className="mf-prod-name">{fb.advertisement.title}</span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="mf-empty">
                        <MessageSquare size={64} color="#d1d5db" strokeWidth={1} />
                        <p>{t('No feedbacks received yet.')}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyFeedbacks;

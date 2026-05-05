import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from '../../../context/TranslationContext';
import { useAuth } from '../../../context/AuthContext';
import { CreditCard, Check, Info, Loader2, RefreshCw, ChevronRight, Globe, ShieldCheck } from 'lucide-react';
import subscriptionService from '../../../services/subscriptionService';
import './Membership.css';

const Membership = () => {
    const { t } = useTranslation();
    const { user } = useAuth();

    const [activeTab, setActiveTab] = useState('private'); // private, business
    const [currency, setCurrency] = useState('GBP');
    const [plans, setPlans] = useState([]);
    const [currentSub, setCurrentSub] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);

            setError(null);

            const [plansRes, subRes] = await Promise.all([
                subscriptionService.getSubscriptionPlans(currency, 'en'),
                subscriptionService.getCurrentSubscription(),
            ]);

            if (plansRes.success) {
                setPlans(plansRes.data?.plans || []);
            } else {
                setError(plansRes.message || t('Failed to load plans'));
            }

            if (subRes.success && subRes.data) {
                setCurrentSub(subRes.data);
            }
        } catch (err) {
            console.error('Error fetching membership data:', err);
            setError(t('An error occurred while loading membership data'));
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [currency, t]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSelectPlan = async (plan) => {
        if (currentSub && plan.slug === currentSub.plan_slug) {
            return;
        }

        if (plan.slug === 'green' || parseFloat(plan.target_currency?.total_price || 0) === 0) {
            if (window.confirm(t('Switch to the free Red plan?'))) {
                try {
                    const res = await subscriptionService.activateFreePlan(user.email);
                    if (res.success) {
                        alert(t('Plan switched successfully!'));
                        fetchData(true);
                    }
                } catch (err) {
                    alert(t('Failed to switch plan.'));
                }
            }
            return;
        }

        alert(t('To upgrade to this plan, please complete the payment in the mobile app or via web checkout (coming soon).'));
    };

    const filteredPlans = plans.filter(p => {
        const typeMatch = (p.plan_type || '').toLowerCase() === activeTab.toLowerCase();
        return typeMatch;
    });

    return (
        <div className="membership-container">
            <div className="mem-header-row">
                <div className="mem-header-left">
                    <h3 className="mem-section-heading">{t('Membership Plans')}</h3>
                    <button
                        className={`mem-btn-refresh ${refreshing ? 'spinning' : ''}`}
                        onClick={() => fetchData(true)}
                        disabled={loading || refreshing}
                    >
                        <RefreshCw size={18} />
                    </button>
                </div>
                <div className="mem-currency-selector">
                    <Globe size={16} />
                    <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                        <option value="GBP">GBP (£)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="USD">USD ($)</option>
                    </select>
                </div>
            </div>

            {currentSub && (
                <div className="mem-current-sub-card">
                    {/* Colour bar with plan name + status badge inside */}
                    <div
                        className="mem-plan-color-bar"
                        style={{ backgroundColor: '#f3f4f6' }}
                    >
                        <h4 className="mem-plan-name-in-bar">{currentSub.plan_name}</h4>
                        <div className={`mem-status-badge status-${currentSub.status}`}>
                            {currentSub.status === 'active' ? <ShieldCheck size={14} /> : null}
                            {currentSub.status}
                        </div>

                        {/* <span className="mem-label">{t('Current Plan')}</span>
                        <p className="mem-expiry">
                            {currentSub.status === 'active' ? t('Valid until') : t('Expired on')}: {new Date(currentSub.end_date).toLocaleDateString()}
                        </p> */}

                    </div>
                    {/* Expiry info below */}
                    <div className="mem-current-body">
                        <span className="mem-label">{t('Current Plan')}</span>
                        <p className="mem-expiry">
                            {currentSub.status === 'active' ? t('Valid until') : t('Expired on')}: {new Date(currentSub.end_date).toLocaleDateString()}
                        </p>
                    </div>
                </div>
            )}


            <div className="mem-tabs">
                <button
                    className={`mem-tab ${activeTab === 'private' ? 'active' : ''}`}
                    onClick={() => setActiveTab('private')}
                >
                    {t('Private')}
                </button>
                <button
                    className={`mem-tab ${activeTab === 'business' ? 'active' : ''}`}
                    onClick={() => setActiveTab('business')}
                >
                    {t('Business')}
                </button>
            </div>

            <div className="mem-content">
                {loading && !refreshing ? (
                    <div className="ma-loading-state"><div className="ma-spinner"></div></div>
                ) : error ? (
                    <div className="ma-error-state">
                        <p>{error}</p>
                        <button className="ma-btn-retry" onClick={() => fetchData()}>{t('common.retry', 'Retry')}</button>
                    </div>
                ) : (
                    <div className="mem-plans-grid">
                        {filteredPlans.map(plan => {
                            const isCurrent = currentSub && plan.slug === currentSub.plan_slug;
                            const priceData = plan.target_currency || {};
                            const planColor = plan.color || '#4CAF50';

                            return (
                                <div key={plan.id} className={`mem-plan-card ${isCurrent ? 'current' : ''}`}>
                                    <div className="mem-plan-header" style={{ backgroundColor: planColor }}>
                                        <h4 className="mem-plan-title">{plan.name}</h4>
                                    </div>

                                    <div className="mem-plan-body">
                                        <div className="mem-plan-price">
                                            {priceData.symbol}{priceData.total_price}
                                            <span className="mem-price-period">/{t('year')}</span>
                                        </div>

                                        <p className="mem-plan-subheading">{plan.subheading}</p>

                                        <div className="mem-features-list">
                                            <p className="mem-features-title">{plan.name} plan includes</p>
                                            {plan.description_bullets?.map((feature, idx) => (
                                                <div key={idx} className="mem-feature-item">
                                                    <span className="mem-bullet">•</span>
                                                    <span>{feature}</span>
                                                </div>
                                            ))}
                                        </div>

                                        <button
                                            className={`mem-btn-post ${isCurrent ? 'current' : ''}`}
                                            disabled={isCurrent}
                                            onClick={() => handleSelectPlan(plan)}
                                            style={!isCurrent ? { backgroundColor: 'var(--primary)' } : {}}
                                        >
                                            {isCurrent ? t('Current Plan') : `${t('Upgrade to')} ${plan.name}`}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                        {filteredPlans.length === 0 && (
                            <div className="mem-empty-plans">
                                {t('No membership plans available for this category.')}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="mem-footer-info">
                <Info size={16} />
                <p>{t('Read our Subscriptions & Billing Policy and Refund Policy.')}</p>
            </div>
        </div>
    );
};

export default Membership;

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from '../../context/TranslationContext';
import { useAuth } from '../../context/AuthContext';
import { Check, Info, Loader2, ArrowLeft } from 'lucide-react';
import subscriptionService from '../../services/subscriptionService';
import Button from '../../components/common/Button';
import './AllMemberships.css';

const AllMemberships = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();
    const { setAuthData } = useAuth();
    const { email } = location.state || {};
    
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currency, setCurrency] = useState('GBP');

    useEffect(() => {
        const fetchPlans = async () => {
            try {
                const res = await subscriptionService.getSubscriptionPlans(currency, 'en');
                if (res.success) {
                    setPlans(res.data.plans);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchPlans();
    }, [currency]);

    const handleSelectPlan = (plan) => {
        if (plan.slug === 'green' || parseFloat(plan.target_currency?.total_price || 0) === 0) {
            handleActivateFree(plan);
        } else {
            navigate('/membership-payment', { state: { plan, email } });
        }
    };

    const handleActivateFree = async (plan) => {
        try {
            setLoading(true);
            const res = await subscriptionService.activateFreePlan(email);
            if (res.success) {
                // Update auth state with new user data/tokens
                if (res.data && res.data.user) {
                    setAuthData(res.data);
                }
                alert('Your free Green plan has been activated!');
                navigate('/search');
            }
        } catch (err) {
            alert('Failed to activate plan');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading-container"><Loader2 className="spinning" /></div>;

    return (
        <div className="memberships-container">
            <header className="memberships-header">
                <button onClick={() => navigate(-1)} className="back-btn">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="header-title">All Memberships</h1>
            </header>

            <div className="plans-grid">
                {plans.map(plan => {
                    const priceData = plan.target_currency || {};
                    const isFree = parseFloat(priceData.total_price) === 0;
                    
                    return (
                        <div key={plan.id} className={`membership-card ${plan.tag === 'popular' ? 'featured' : ''}`}>
                            <div className="plan-header" style={{ backgroundColor: plan.color || '#4CAF50' }}>
                                <h2 className="plan-name">{plan.name}</h2>
                                {plan.tag === 'popular' && <span className="plan-tag">POPULAR</span>}
                            </div>
                            
                            <div className="plan-body">
                                <p className="plan-subheading">{plan.subheading}</p>
                                
                                <div className="plan-price">
                                    <span className="price-symbol">{priceData.symbol}</span>
                                    <span className="price-amount">{parseFloat(priceData.total_price || 0).toLocaleString()}</span>
                                    <span className="price-period">/ year</span>
                                </div>

                                <div className="plan-info-row">
                                    <p className="renewal-info">
                                        {isFree ? `FREE, then ${priceData.symbol}${parseFloat(plan.renewal?.total_price || 0).toLocaleString()} / ${plan.duration_days} days` : `Price ${priceData.symbol}${parseFloat(priceData.total_price || 0).toLocaleString()} / ${plan.duration_days} days`}
                                    </p>
                                    <Info size={16} color="#999" />
                                </div>

                                <Button 
                                    variant="primary" 
                                    className="btn-full select-plan-btn" 
                                    onClick={() => handleSelectPlan(plan)}
                                    style={{ borderRadius: '24px', backgroundColor: 'var(--primary)' }}
                                >
                                    Select {plan.name}
                                </Button>

                                <div className="features-section">
                                    <p className="features-title">{plan.name} plan includes:</p>
                                    {plan.description_bullets?.map((bullet, idx) => (
                                        <div key={idx} className="feature-item">
                                            <Check size={16} color="#4CAF50" className="check-icon" />
                                            <span>{bullet}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default AllMemberships;

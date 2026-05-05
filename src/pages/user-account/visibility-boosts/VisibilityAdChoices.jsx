import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { ChevronLeft, Check, Info, Clock, MapPin } from 'lucide-react';
import './VisibilityAdChoices.css';

const VisibilityAdChoices = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const routerLocation = useLocation();
    
    const { planType, plans, distancePlans } = routerLocation.state || {};
    
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [selectedDistance, setSelectedDistance] = useState(null);

    if (!plans || plans.length === 0) {
        return (
            <div className="vac-error">
                <p>{t('No plans found for this type')}</p>
                <button onClick={() => navigate('/settings/visibility-boosts')}>{t('Go Back')}</button>
            </div>
        );
    }

    const handleContinue = () => {
        if (!selectedPlan) return;
        
        const nextPath = `/settings/visibility-boosts/products`;

        navigate(nextPath, { 
            state: { 
                planType,
                plans,
                distancePlans,
                selectedPlan,
                selectedDistance
            } 
        });
    };

    return (
        <div className="visibility-ad-choices-container">
            <div className="vac-header">
                <button className="vac-back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                    <span>{t('Select Options')}</span>
                </button>
            </div>

            <div className="vac-content">
                <div className="vac-plan-summary">
                    <h3 className="vac-plan-name">{plans[0].name}</h3>
                    <p className="vac-plan-desc">{plans[0].long_description || plans[0].description}</p>
                </div>
                
                {/* Plan/Duration Selection */}
                <div className="vac-section">
                    <h4 className="vac-section-title">
                        <Clock size={18} />
                        {t('Select Duration')}
                    </h4>
                    <div className="vac-options-grid">
                        {plans.map(p => (
                            <div 
                                key={p.id} 
                                className={`vac-option-card ${selectedPlan?.id === p.id ? 'selected' : ''}`}
                                onClick={() => setSelectedPlan(p)}
                            >
                                <div className="vac-opt-info">
                                    <span className="vac-opt-title">{p.duration_label || `${p.duration_days} ${t('Days')}`}</span>
                                    {p.description && <span className="vac-opt-desc">{p.description}</span>}
                                </div>
                                <div className="vac-opt-price">
                                    {p.currency_code === 'GBP' ? '£' : '£'} {p.discounted_price || p.price}
                                </div>
                                <div className={`vac-checkbox ${selectedPlan?.id === p.id ? 'checked' : ''}`}>
                                    {selectedPlan?.id === p.id && <Check size={14} color="#fff" />}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Distance/Radius Selection (Optional - for Targeted Boost) */}
                {distancePlans && distancePlans.length > 0 && planType === 'targeted' && (
                    <div className="vac-section">
                        <h4 className="vac-section-title">
                            <MapPin size={18} />
                            {t('Select Search Radius')}
                        </h4>
                        <div className="vac-options-grid">
                            {distancePlans.map(dist => (
                                <div 
                                    key={dist.id} 
                                    className={`vac-option-card ${selectedDistance?.id === dist.id ? 'selected' : ''}`}
                                    onClick={() => setSelectedDistance(dist)}
                                >
                                    <div className="vac-opt-info">
                                        <span className="vac-opt-title">{dist.radius} km</span>
                                        <span className="vac-opt-desc">{t('Reach buyers within this distance')}</span>
                                    </div>
                                    <div className="vac-opt-price">
                                        +{dist.currency_code === 'GBP' ? '£' : '£'} {dist.price}
                                    </div>
                                    <div className={`vac-checkbox ${selectedDistance?.id === dist.id ? 'checked' : ''}`}>
                                        {selectedDistance?.id === dist.id && <Check size={14} color="#fff" />}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="vac-info-footer">
                    <Info size={16} />
                    <p>{t('You will be able to select the advertisement to boost in the next step.')}</p>
                </div>

                <div className="vac-footer">
                    <button 
                        className="vac-btn-continue" 
                        disabled={!selectedPlan || (planType === 'targeted' && !selectedDistance)}
                        onClick={handleContinue}
                    >
                        {t('Continue')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VisibilityAdChoices;

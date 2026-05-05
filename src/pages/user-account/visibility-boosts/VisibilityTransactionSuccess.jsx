import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { CheckCircle2, Megaphone, ArrowRight } from 'lucide-react';
import './VisibilityTransactionSuccess.css';

const VisibilityTransactionSuccess = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const routerLocation = useLocation();
    
    const cartData = routerLocation.state;

    useEffect(() => {
        if (!cartData) {
            navigate('/settings/visibility-boosts');
        }
    }, [cartData, navigate]);

    if (!cartData) return null;

    const { selectedPlan, advertisement } = cartData;

    return (
        <div className="visibility-success-container">
            <div className="vs-content">
                <div className="vs-icon-wrapper">
                    <CheckCircle2 size={64} color="#10b981" />
                </div>
                
                <h2 className="vs-title">{t('Success!')}</h2>
                <p className="vs-subtitle">
                    {t('Your visibility boost has been activated successfully.')}
                </p>

                <div className="vs-summary-card">
                    <div className="vs-summary-header">
                        <Megaphone size={20} color="#3b82f6" />
                        <span>{t('Boosting Active')}</span>
                    </div>
                    <div className="vs-summary-body">
                        <p className="vs-summary-ad">
                            {cartData.selectedProducts?.length > 1 
                                ? `${cartData.selectedProducts.length} ${t('Products Boosted')}`
                                : advertisement.title}
                        </p>
                        <p className="vs-summary-plan">{selectedPlan.name}</p>
                    </div>
                </div>

                <div className="vs-actions">
                    <button className="vs-btn-main" onClick={() => navigate('/settings/my-ads')}>
                        {t('View My Listings')}
                    </button>
                    <button className="vs-btn-secondary" onClick={() => navigate('/settings/visibility-boosts')}>
                        {t('Manage Boosts')}
                        <ArrowRight size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VisibilityTransactionSuccess;

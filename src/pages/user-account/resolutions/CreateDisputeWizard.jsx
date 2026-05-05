import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { 
    ChevronLeft, Users, Repeat, AlertCircle, Info, Upload, 
    X, Check, HelpCircle, FileText, Package, CreditCard, 
    MessageSquare, Copy, DollarSign, ExternalLink, Shield, ArrowRight
} from 'lucide-react';
import disputeService from '../../../services/disputeService';
import './CreateDisputeWizard.css';

const CreateDisputeWizard = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();
    
    const [step, setStep] = useState(0); // Start with Info step (Step 0)
    const [loading, setLoading] = useState(false);
    
    // Form State
    const [disputeType, setDisputeType] = useState(null);
    const [selectedProblems, setSelectedProblems] = useState([]);
    const [formData, setFormData] = useState({
        issue: '',
        amount: '',
        additionalInfo: ''
    });
    const [files, setFiles] = useState([]);
    const [agreed, setAgreed] = useState(false);

    useEffect(() => {
        // Handle pre-selection if coming from IssueDetail or elsewhere
        if (location.state) {
            if (location.state.preSelectedType) {
                setDisputeType(location.state.preSelectedType);
                setStep(2); // Skip Info and Type selection
            }
            if (location.state.issueId) {
                // Potential logic to link this dispute to an existing issue
            }
        }
    }, [location.state]);

    const disputeTypes = [
        {
            id: 'buyer_initiated',
            title: t('Buyer-initiated Disputes & Issues'),
            subtitle: t('This is for all Buyer-initiated Disputes'),
            icon: <Users size={24} />,
        },
        {
            id: 'seller_initiated',
            title: t('Seller-initiated Dispute & Issues'),
            subtitle: t('This is for all Seller-initiated Disputes'),
            icon: <Users size={24} />,
        },
        {
            id: 'transaction',
            title: t('Transaction Disputes'),
            subtitle: t('This is for both Seller and Buyer-initiated transaction disputes'),
            icon: <Repeat size={24} />,
        },
    ];

    const getProblems = () => {
        switch (disputeType) {
            case 'transaction':
                return [
                    { id: 'unauthorized_transaction', title: t('Unauthorized transaction'), subtitle: t('An unauthorized payment was made by me'), icon: <AlertCircle size={24} /> },
                    { id: 'duplicate_payment', title: t('Duplicate payment'), subtitle: t('An extra payment for same amount on this charge'), icon: <Copy size={24} /> },
                    { id: 'refund_buyer_fee', title: t("Request refund for buyer's fee"), subtitle: t('An exchange was not completed'), icon: <DollarSign size={24} /> },
                    { id: 'something_else', title: t('Something else?'), subtitle: t('A transaction problem of different kind'), icon: <HelpCircle size={24} /> },
                ];
            case 'buyer_initiated':
                return [
                    { id: 'item_not_described', title: t('Item Not as Described'), subtitle: t('Significantly different, damaged or misrepresented'), icon: <Package size={24} /> },
                    { id: 'item_not_received', title: t('Item Not Received'), subtitle: t('Loss, theft, or delivery problems'), icon: <AlertCircle size={24} /> },
                    { id: 'refund_from_seller', title: t('Request refund from the Seller'), subtitle: t('Issues discovered after exchange'), icon: <DollarSign size={24} /> },
                    { id: 'change_of_mind', title: t('Change of mind & cancellation'), subtitle: t('Return or cancel even if seller agreed'), icon: <X size={24} /> },
                    { id: 'something_else', title: t('Something else?'), subtitle: t('A problem of different kind'), icon: <HelpCircle size={24} /> },
                ];
            case 'seller_initiated':
                return [
                    { id: 'buyer_not_paying', title: t('Buyer Not Paying'), subtitle: t('Committed but hasn\'t paid'), icon: <DollarSign size={24} /> },
                    { id: 'buyer_returned_item', title: t('Buyer Returned Item'), subtitle: t('Item returned but refund not processed'), icon: <Package size={24} /> },
                    { id: 'false_claim', title: t('False Claim by Buyer'), subtitle: t('Misleading claims about item'), icon: <AlertCircle size={24} /> },
                    { id: 'something_else', title: t('Something else?'), subtitle: t('A problem of different kind'), icon: <HelpCircle size={24} /> },
                ];
            default: return [];
        }
    };

    const toggleProblem = (id) => {
        if (selectedProblems.includes(id)) {
            setSelectedProblems(selectedProblems.filter(p => p !== id));
        } else {
            setSelectedProblems([...selectedProblems, id]);
        }
    };

    const handleFileUpload = (e) => {
        const uploadedFiles = Array.from(e.target.files);
        setFiles([...files, ...uploadedFiles]);
    };

    const removeFile = (index) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const disputeData = {
                dispute_type: disputeType,
                problems: selectedProblems,
                issue_description: formData.issue,
                amount: parseFloat(formData.amount),
                additional_notes: formData.additionalInfo,
                related_issue_id: location.state?.issueId || null
            };

            await disputeService.createDispute(disputeData);
            alert(t('Dispute Submitted Successfully'));
            navigate('/settings/resolutions');
        } catch (error) {
            alert(t('Failed to submit dispute'));
        } finally {
            setLoading(false);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 0: // Info Step
                return (
                    <div className="wiz-step wiz-info-step">
                        <div className="info-hero">
                            <HelpCircle size={64} color="#3b82f6" strokeWidth={1.5} />
                            <h2>{t('Dispute Resolution')}</h2>
                            <p>{t('Learn how the dispute resolution process works on RoundBuy.')}</p>
                        </div>
                        
                        <div className="info-steps-list">
                            <div className="info-item">
                                <div className="info-num">1</div>
                                <div className="info-text">
                                    <h4>{t('Open an Issue')}</h4>
                                    <p>{t('Communicate directly with the other party to try and resolve the problem.')}</p>
                                </div>
                            </div>
                            <div className="info-item">
                                <div className="info-num">2</div>
                                <div className="info-text">
                                    <h4>{t('Escalate to Dispute')}</h4>
                                    <p>{t('If you cannot reach an agreement, you can escalate the issue to a formal dispute.')}</p>
                                </div>
                            </div>
                            <div className="info-item">
                                <div className="info-num">3</div>
                                <div className="info-text">
                                    <h4>{t('Admin Mediation')}</h4>
                                    <p>{t('RoundBuy admins will review the evidence and make a final decision.')}</p>
                                </div>
                            </div>
                        </div>

                        <div className="info-guarantee">
                            <Shield size={20} color="#10b981" />
                            <span>{t('Your transactions are protected by RoundBuy Guarantee.')}</span>
                        </div>
                    </div>
                );
            case 1:
                return (
                    <div className="wiz-step">
                        <span className="wiz-instruction">{t('Choose one, from below:')}</span>
                        <div className="wiz-card-list">
                            {disputeTypes.map(type => (
                                <button 
                                    key={type.id} 
                                    className={`wiz-card ${disputeType === type.id ? 'selected' : ''}`}
                                    onClick={() => setDisputeType(type.id)}
                                >
                                    <div className="wiz-card-icon">{type.icon}</div>
                                    <div className="wiz-card-content">
                                        <span className="wiz-card-title">{type.title}</span>
                                        <span className="wiz-card-subtitle">{type.subtitle}</span>
                                    </div>
                                    <div className="wiz-card-check">
                                        {disputeType === type.id && <Check size={16} color="#fff" />}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                );
            case 2:
                return (
                    <div className="wiz-step">
                        <div className="wiz-category-badge">
                            <Repeat size={14} />
                            <span>{disputeTypes.find(t => t.id === disputeType)?.title}</span>
                        </div>
                        <span className="wiz-instruction">{t('Select at least one problem from below:')}</span>
                        <div className="wiz-card-list">
                            {getProblems().map(prob => (
                                <button 
                                    key={prob.id} 
                                    className={`wiz-card ${selectedProblems.includes(prob.id) ? 'selected' : ''}`}
                                    onClick={() => toggleProblem(prob.id)}
                                >
                                    <div className="wiz-card-icon">{prob.icon}</div>
                                    <div className="wiz-card-content">
                                        <span className="wiz-card-title">{prob.title}</span>
                                        <span className="wiz-card-subtitle">{prob.subtitle}</span>
                                    </div>
                                    <div className="wiz-card-check">
                                        {selectedProblems.includes(prob.id) && <Check size={16} color="#fff" />}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                );
            case 3:
                return (
                    <div className="wiz-step">
                        <div className="wizard-intro">
                            <h2>{t('Give us the details')}</h2>
                            <p>{t("Tell us about the issue you're having")}</p>
                        </div>
                        
                        <div className="wiz-form-group">
                            <label>{t("What's the issue?")}</label>
                            <textarea 
                                className="wiz-input wiz-textarea"
                                placeholder={t('Fill in!')}
                                value={formData.issue}
                                onChange={(e) => setFormData({...formData, issue: e.target.value})}
                            />
                        </div>

                        <div className="wiz-form-group">
                            <label>{t("What's the amount?")}</label>
                            <div className="wiz-amount-wrapper">
                                <span className="wiz-currency">£</span>
                                <input 
                                    type="number"
                                    className="wiz-input wiz-amount-input"
                                    placeholder="0.00"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({...formData, amount: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="wiz-form-group">
                            <label>{t('Anything else we should know?')}</label>
                            <textarea 
                                className="wiz-input wiz-textarea"
                                placeholder={t('Fill in!')}
                                value={formData.additionalInfo}
                                onChange={(e) => setFormData({...formData, additionalInfo: e.target.value})}
                            />
                        </div>
                    </div>
                );
            case 4:
                return (
                    <div className="wiz-step">
                        <div className="wizard-intro">
                            <h2>{t('Upload dispute evidence')}</h2>
                            <p>{t('Please provide evidence for the dispute')}</p>
                        </div>

                        <div className="wiz-form-group">
                             <label>{t('List of evidence types:')}</label>
                             <ul className="wiz-evidence-list-hint">
                                 <li>{t('Exchange confirmation & proof')}</li>
                                 <li>{t('Tracking/return information')}</li>
                                 <li>{t('Seller & Buyer communication history')}</li>
                             </ul>
                        </div>

                        <label className="wiz-upload-box">
                            <input type="file" multiple onChange={handleFileUpload} style={{display: 'none'}} />
                            <Upload size={48} color="#6b7280" />
                            <span className="wiz-upload-text">
                                <span>{t('Choose file(s)')}</span> {t('or drag file(s) here')}
                            </span>
                        </label>

                        {files.length > 0 && (
                            <div className="wiz-file-list">
                                {files.map((file, idx) => (
                                    <div key={idx} className="wiz-file-item">
                                        <FileText size={20} color="#3b82f6" />
                                        <span className="wiz-file-name">{file.name}</span>
                                        <button onClick={() => removeFile(idx)} className="wiz-file-remove">
                                            <X size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="wiz-agreement-check">
                            <label className="wiz-agreement">
                                <div className={`wiz-checkbox ${agreed ? 'checked' : ''}`}>
                                    {agreed && <Check size={14} color="#fff" />}
                                    <input 
                                        type="checkbox" 
                                        style={{display:'none'}} 
                                        checked={agreed}
                                        onChange={() => setAgreed(!agreed)}
                                    />
                                </div>
                                <span className="wiz-agreement-text">
                                    {t('By clicking the "Submit dispute" button below you\'re agreeing to abide by provided information will RoundBuy once you submit this case')}
                                </span>
                            </label>
                        </div>
                    </div>
                );
            default: return null;
        }
    };

    const isNextDisabled = () => {
        if (step === 0) return false;
        if (step === 1) return !disputeType;
        if (step === 2) return selectedProblems.length === 0;
        if (step === 3) return !formData.issue.trim() || !formData.amount.trim();
        if (step === 4) return !agreed || files.length === 0;
        return false;
    };

    return (
        <div className="dispute-wizard">
            <div className="wizard-header">
                <button className="back-btn" onClick={() => step > 0 ? setStep(step - 1) : navigate(-1)}>
                    <ChevronLeft size={24} />
                </button>
                <h3>{t('Dispute an Issue')}</h3>
                <span className="wizard-step-indicator">{step}/4</span>
            </div>

            <div className="wizard-content">
                {renderStep()}

                <div className="wiz-info-footer">
                    <span>{t('More information on Disputes & Resolution,')} <a href="#">{t('click here')}</a></span>
                    <HelpCircle size={18} color="#3b82f6" />
                </div>
            </div>

            <div className="wizard-footer">
                <div className="wiz-footer-container">
                    {step > 0 && (
                        <button className="wiz-btn-back" onClick={() => setStep(step - 1)}>
                            {t('Back')}
                        </button>
                    )}
                    <button 
                        className={`wiz-btn-next ${step === 0 ? 'hero-btn' : ''}`}
                        onClick={() => step < 4 ? setStep(step + 1) : handleSubmit()}
                        disabled={isNextDisabled() || loading}
                    >
                        {loading ? t('Submitting...') : 
                         step === 0 ? (
                             <>
                                <span>{t('Continue to Selection')}</span>
                                <ArrowRight size={18} />
                             </>
                         ) :
                         step === 4 ? t('Submit dispute') : 
                         t('Continue')
                        }
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateDisputeWizard;

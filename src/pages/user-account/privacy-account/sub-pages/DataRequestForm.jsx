import React, { useState } from 'react';
import { useTranslation } from '../../../../context/TranslationContext';
import { ChevronLeft, FileText, Info, Loader2, CheckCircle } from 'lucide-react';
import { useAuth } from '../../../../context/AuthContext';
import './PrivacySubPages.css';

const DataRequestForm = ({ requestType, title, onBack }) => {
    const { t } = useTranslation();
    const { user } = useAuth();
    const [reason, setReason] = useState('');
    const [additionalInfo, setAdditionalInfo] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const getFormFields = () => {
        switch (requestType) {
            case 'deletion':
                return {
                    reasonLabel: t('account.reason_deletion', 'Reason for Data Deletion Request'),
                    reasonPlaceholder: t('account.reason_deletion_placeholder', 'Please explain why you want to delete your data...'),
                    additionalLabel: t('account.additional_info', 'Additional Information (Optional)'),
                    additionalPlaceholder: t('account.additional_info_placeholder', 'Any additional details you want to share...'),
                };
            case 'download':
                return {
                    reasonLabel: t('account.purpose_download', 'Purpose of Data Download'),
                    reasonPlaceholder: t('account.purpose_download_placeholder', 'Please explain why you need to download your data...'),
                    additionalLabel: t('account.specific_data', 'Specific Data Required (Optional)'),
                    additionalPlaceholder: t('account.specific_data_placeholder', 'Specify if you need specific data categories...'),
                };
            case 'delete_data':
                return {
                    reasonLabel: t('account.reason_delete_data', 'Reason for Deleting Personal Data'),
                    reasonPlaceholder: t('account.reason_delete_data_placeholder', 'Please explain why you want to delete your personal data...'),
                    additionalLabel: t('account.confirmation', 'Confirmation Statement'),
                    additionalPlaceholder: t('account.confirm_deletion_text', 'Type "I confirm deletion" to proceed...'),
                };
            case 'delete_account':
                return {
                    reasonLabel: t('account.reason_delete_account', 'Reason for Account Deletion'),
                    reasonPlaceholder: t('account.reason_delete_account_placeholder', 'Please tell us why you want to delete your account...'),
                    additionalLabel: t('account.confirmation_account', 'Confirmation Statement'),
                    additionalPlaceholder: t('account.confirm_account_text', 'Type "DELETE MY ACCOUNT" to confirm...'),
                };
            default:
                return {
                    reasonLabel: t('account.reason_request', 'Reason for Request'),
                    reasonPlaceholder: t('account.reason_request_placeholder', 'Please provide details...'),
                    additionalLabel: t('account.additional_info', 'Additional Information'),
                    additionalPlaceholder: t('account.additional_info_placeholder', 'Any additional details...'),
                };
        }
    };

    const formFields = getFormFields();

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!reason.trim()) {
            alert(t('account.reason_required', 'Please provide a reason for your request'));
            return;
        }

        if (requestType === 'delete_data' && additionalInfo.trim() !== 'I confirm deletion') {
            alert(t('account.confirm_deletion_error', 'Please type "I confirm deletion" to proceed'));
            return;
        }

        if (requestType === 'delete_account' && additionalInfo.trim() !== 'DELETE MY ACCOUNT') {
            alert(t('account.confirm_account_error', 'Please type "DELETE MY ACCOUNT" to confirm'));
            return;
        }

        try {
            setIsSubmitting(true);
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));
            setIsSuccess(true);
        } catch (error) {
            alert(t('common.error', 'An error occurred. Please try again.'));
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="privacy-subpage success-view">
                <CheckCircle size={64} color="#10b981" />
                <h2>{t('account.request_submitted', 'Request Submitted')}</h2>
                <p>{t('account.request_success_message', `Your ${title.toLowerCase()} request has been submitted successfully. Our admin team will review it and contact you within 7-14 business days.`)}</p>
                <button className="btn-primary-wide" onClick={onBack}>
                    {t('common.done', 'Done')}
                </button>
            </div>
        );
    }

    return (
        <div className="privacy-subpage">
            <div className="subpage-header">
                <button className="back-btn" onClick={onBack}>
                    <ChevronLeft size={20} />
                    <span>{t('common.back', 'Back')}</span>
                </button>
                <h2>{t('account.submit_request', 'Submit Request')}</h2>
            </div>

            <div className="subpage-content">
                <div className="request-type-header">
                    <FileText size={40} className="header-icon" />
                    <h3>{title}</h3>
                    <p>{t('account.request_form_subtitle', 'Please fill out the form below to submit your request to our admin team')}</p>
                </div>

                <div className="request-info-card">
                    <div className="info-row">
                        <span className="label font-medium">{t('common.email', 'Email')}:</span>
                        <span className="value">{user?.email || 'N/A'}</span>
                    </div>
                </div>

                <form className="request-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>{formFields.reasonLabel} <span className="required">*</span></label>
                        <textarea 
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder={formFields.reasonPlaceholder}
                            rows={5}
                            maxLength={500}
                        />
                        <span className="char-count">{reason.length} / 500</span>
                    </div>

                    <div className="form-group">
                        <label>
                            {formFields.additionalLabel}
                            {(requestType === 'delete_data' || requestType === 'delete_account') && <span className="required"> *</span>}
                        </label>
                        <textarea 
                            value={additionalInfo}
                            onChange={(e) => setAdditionalInfo(e.target.value)}
                            placeholder={formFields.additionalPlaceholder}
                            rows={3}
                        />
                    </div>

                    <div className="pi-info-box">
                        <Info size={20} className="info-icon" />
                        <div className="info-text">
                            <h4>{t('account.important_notice', 'Important Notice')}</h4>
                            <ul>
                                <li>{t('account.notice_1', 'Your request will be reviewed by our admin team')}</li>
                                <li>{t('account.notice_2', 'Processing time: 7-14 business days')}</li>
                                <li>{t('account.notice_3', 'You will receive email updates on your request status')}</li>
                            </ul>
                        </div>
                    </div>

                    <button className="btn-primary-wide" type="submit" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="spinner" /> : t('account.submit_request', 'Submit Request')}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default DataRequestForm;

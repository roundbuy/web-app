import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import userService from '../../../services/userService';
import { ChevronLeft, FileText, Send, AlertTriangle } from 'lucide-react';
import './RequestDataForm.css';

const RequestDataForm = () => {
    const navigate = useNavigate();
    const [requestType, setRequestType] = useState('download'); // 'download' or 'delete_data'
    const [reason, setReason] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!reason.trim()) {
            setError('Please provide a reason for your request.');
            return;
        }

        setSubmitting(true);
        setError('');
        try {
            const res = await userService.submitDataRequest({
                requestType,
                reason,
                additionalInfo: 'Web request for CSV delivery'
            });

            if (res.success) {
                navigate('/account/access-rights-confirmation', { 
                    state: { 
                        requestId: res.data.requestId,
                        email: res.data.email || 'your registered email'
                    } 
                });
            }
        } catch (err) {
            console.error('Failed to submit data request', err);
            setError('Failed to submit request. Please try again later.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="request-data-root">
            <header className="rd-header">
                <button className="back-btn" onClick={() => navigate('/account/permissions')}>
                    <ChevronLeft size={24} />
                    <h1>Request My Data</h1>
                </button>
            </header>

            <div className="rd-content">
                <div className="rd-intro">
                    <div className="icon-circle">
                        <FileText size={32} color="#001C64" />
                    </div>
                    <p>Under GDRP and our Privacy Policy, you have the right to access a copy of all personal data we process about you.</p>
                </div>

                <form className="rd-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Request Type</label>
                        <select 
                            value={requestType} 
                            onChange={(e) => setRequestType(e.target.value)}
                            className="rd-select"
                        >
                            <option value="download">Download My Data (CSV)</option>
                            <option value="delete_data">Archive & Export</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Reason for Request</label>
                        <textarea 
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="e.g., Personal records, transparency review, etc."
                            className="rd-textarea"
                            rows="4"
                            required
                        ></textarea>
                    </div>

                    <div className="rd-warning">
                        <AlertTriangle size={18} />
                        <p>Processing may take up to 3 business days. You will receive an email with the CSV attachment.</p>
                    </div>

                    {error && <p className="rd-error">{error}</p>}

                    <button 
                        type="submit" 
                        className="rd-submit-btn"
                        disabled={submitting}
                    >
                        {submitting ? 'Submitting...' : 'Submit Request'}
                        {!submitting && <Send size={18} />}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default RequestDataForm;

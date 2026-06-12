import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import kycService from '../../../services/kycService';
import userService from '../../../services/userService';
import { Shield, UploadCloud, CheckCircle, AlertTriangle, Clock, RefreshCw, X } from 'lucide-react';
import './KYCVerification.css';

const COUNTRIES = [
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'NZ', name: 'New Zealand', flag: '🇳🇿' },
];

const KYCVerification = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [status, setStatus] = useState(null); // 'unverified', 'pending', 'approved', 'rejected'
  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [step, setStep] = useState(1);
  const [selectedCountry, setSelectedCountry] = useState(user?.preferred_country || 'GB');
  const [detectedCountry, setDetectedCountry] = useState(null);
  const [verificationType, setVerificationType] = useState('kyc'); // 'kyc' or 'kyb'
  
  const [docTypes, setDocTypes] = useState([]);
  const [selectedDocType, setSelectedDocType] = useState('');
  
  const [businessName, setBusinessName] = useState('');
  const [businessReg, setBusinessReg] = useState('');

  const [files, setFiles] = useState({
    front_document: null,
    back_document: null,
    selfie: null,
    business_reg: null
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStatus();
    autoDetectCountry();
  }, []);

  const autoDetectCountry = async () => {
    try {
      const res = await userService.detectCountry();
      if (res && res.success && res.data && res.data.country_code) {
        const code = res.data.country_code.toUpperCase();
        const countryExists = COUNTRIES.some(c => c.code === code);
        if (countryExists) {
          setSelectedCountry(code);
          setDetectedCountry(code);
        }
      }
    } catch (err) {
      console.error('Error auto-detecting country:', err);
    }
  };

  useEffect(() => {
    if (step === 2) {
      fetchDocTypes(selectedCountry);
    }
  }, [step, selectedCountry]);

  const fetchStatus = async () => {
    try {
      const res = await kycService.getKycStatus();
      if (res.success) {
        setStatus(res.data.status);
        setStatusData(res.data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load status');
    } finally {
      setLoading(false);
    }
  };

  const fetchDocTypes = async (country) => {
    try {
      const res = await kycService.getDocumentTypes(country);
      if (res.success) {
        setDocTypes(res.data);
        const filtered = res.data.filter(d => d.kyc_type.toLowerCase() === verificationType.toLowerCase());
        if (filtered.length > 0) setSelectedDocType(filtered[0].document_display_name);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileChange = (e, key) => {
    if (e.target.files && e.target.files[0]) {
      setFiles(prev => ({ ...prev, [key]: e.target.files[0] }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDocType) {
      setError('Please select a document type');
      return;
    }
    
    if (verificationType === 'kyc' && (!files.front_document || !files.selfie)) {
      setError('Front document and selfie are required for personal verification.');
      return;
    }

    if (verificationType === 'kyb' && (!files.business_reg || !files.front_document || !businessName || !businessReg)) {
      setError('Business details and all required documents must be provided.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('country_code', selectedCountry);
      formData.append('document_type', selectedDocType);
      
      if (verificationType === 'kyb') {
        formData.append('business_name', businessName);
        formData.append('business_reg_number', businessReg);
      }

      Object.keys(files).forEach(key => {
        if (files[key]) {
          formData.append(key, files[key]);
        }
      });

      const res = await kycService.submitKyc(formData);
      if (res.success) {
        await fetchStatus();
        setStep(1); // Reset
      } else {
        setError(res.message || 'Submission failed');
      }
    } catch (err) {
      console.error(err);
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="kyc-container"><div className="kyc-loader"><RefreshCw className="spin" /> Loading...</div></div>;

  // Render Status Dashboard if not unverified (and not explicitly retrying)
  if (status && status !== 'unverified' && step === 1) {
    return (
      <div className="kyc-container">
        <div className="kyc-dashboard">
          {status === 'pending' && (
            <div className="kyc-status-card pending">
              <Clock size={48} className="status-icon" />
              <h2>Verification Pending</h2>
              <p>We are reviewing your documents. This usually takes 1-2 business days.</p>
            </div>
          )}
          {status === 'approved' && (
            <div className="kyc-status-card approved">
              <CheckCircle size={48} className="status-icon" />
              <h2>Identity Verified</h2>
              <p>Thank you! Your account is fully verified for trading and high-volume transactions.</p>
            </div>
          )}
          {status === 'rejected' && (
            <div className="kyc-status-card rejected">
              <AlertTriangle size={48} className="status-icon" />
              <h2>Verification Failed</h2>
              <p>Reason: {statusData?.rejection_reason || 'Documents unclear or invalid.'}</p>
              <button className="kyc-btn primary" onClick={() => { setStatus('unverified'); setStep(1); }}>
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const renderFileUploader = (label, key, required = false) => {
    const file = files[key];
    return (
      <div className="kyc-file-upload">
        <label>{label} {required && <span className="req">*</span>}</label>
        <div className={`upload-box ${file ? 'has-file' : ''}`}>
          {file ? (
            <div className="file-selected">
              <span className="file-name">{file.name}</span>
              <button type="button" onClick={() => setFiles(prev => ({...prev, [key]: null}))}><X size={16}/></button>
            </div>
          ) : (
            <div className="upload-placeholder">
              <UploadCloud size={24} />
              <span>Click to upload or drag and drop</span>
              <small>JPG, PNG or PDF (Max 10MB)</small>
              <input type="file" accept="image/*,.pdf" onChange={(e) => handleFileChange(e, key)} />
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="kyc-container">
      <div className="kyc-header">
        <Shield size={32} className="kyc-header-icon" />
        <h1>Identity Verification</h1>
        <p>Complete KYC/KYB to unlock all platform features.</p>
      </div>

      <div className="kyc-form-wrapper">
        {error && <div className="kyc-error">{error}</div>}

        {step === 1 && (
          <div className="kyc-step">
            <h3>Step 1: Location & Type</h3>
            
            <div className="kyc-field">
              <label>Select your Country/Region</label>
              <select value={selectedCountry} onChange={e => setSelectedCountry(e.target.value)}>
                {COUNTRIES.map(c => (
                  <option key={c.code} value={c.code}>{c.flag} {c.name}</option>
                ))}
              </select>
              {detectedCountry === selectedCountry && (
                <span className="kyc-detected-info">📍 Auto-detected from your location</span>
              )}
            </div>

            <div className="kyc-field">
              <label>Verification Type</label>
              <div className="kyc-type-selector">
                <div 
                  className={`kyc-type-card ${verificationType === 'kyc' ? 'active' : ''}`}
                  onClick={() => setVerificationType('kyc')}
                >
                  <h4>Personal (KYC)</h4>
                  <p>I am an individual seller/buyer.</p>
                </div>
                <div 
                  className={`kyc-type-card ${verificationType === 'kyb' ? 'active' : ''}`}
                  onClick={() => setVerificationType('kyb')}
                >
                  <h4>Business (KYB)</h4>
                  <p>I am representing a registered company.</p>
                </div>
              </div>
            </div>

            <button className="kyc-btn primary" onClick={() => setStep(2)}>Next Step</button>
          </div>
        )}

        {step === 2 && (
          <div className="kyc-step">
            <h3>Step 2: Document Upload</h3>
            
            <div className="kyc-field">
              <label>Document Type</label>
              <select value={selectedDocType} onChange={e => setSelectedDocType(e.target.value)}>
                {docTypes.filter(d => d.kyc_type.toLowerCase() === verificationType.toLowerCase()).map(d => (
                  <option key={d.id} value={d.document_display_name}>{d.document_display_name}</option>
                ))}
                {docTypes.filter(d => d.kyc_type.toLowerCase() === verificationType.toLowerCase()).length === 0 && (
                  <option value="">No specific documents configured, please upload generic ID</option>
                )}
              </select>
            </div>

            {verificationType === 'kyb' && (
              <div className="kyc-business-details">
                <div className="kyc-field">
                  <label>Business Name *</label>
                  <input type="text" value={businessName} onChange={e => setBusinessName(e.target.value)} placeholder="e.g. Acme Ltd" />
                </div>
                <div className="kyc-field">
                  <label>Registration Number *</label>
                  <input type="text" value={businessReg} onChange={e => setBusinessReg(e.target.value)} placeholder="e.g. 12345678" />
                </div>
                {renderFileUploader('Business Registration Certificate', 'business_reg', true)}
              </div>
            )}

            <div className="kyc-docs-grid">
              {renderFileUploader('ID Front', 'front_document', true)}
              {renderFileUploader('ID Back (If applicable)', 'back_document', false)}
            </div>

            {verificationType === 'kyc' && renderFileUploader('Selfie with ID', 'selfie', true)}

            <div className="kyc-actions">
              <button className="kyc-btn secondary" onClick={() => setStep(1)} disabled={submitting}>Back</button>
              <button className="kyc-btn primary" onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Verification'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default KYCVerification;

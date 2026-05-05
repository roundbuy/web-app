import React, { useState } from 'react';
import { Upload, Camera, Shield, ChevronLeft, AlertCircle, CheckCircle } from 'lucide-react';

const IdentityVerificationFlow = ({ onBack }) => {
    const [step, setStep] = useState(1);
    const [idType, setIdType] = useState('passport');
    const [files, setFiles] = useState({ front: null, back: null });

    const handleUpload = (side) => {
        // Mock upload
        setFiles(prev => ({ ...prev, [side]: 'uploaded' }));
    };

    return (
        <div className="kyc-inner-flow">
            <header className="flow-header">
                <button className="back-link" onClick={onBack}>
                    <ChevronLeft size={18} /> Back to Overview
                </button>
                <h2>Identity Verification</h2>
            </header>

            {step === 1 && (
                <div className="flow-step">
                    <div className="step-intro">
                        <h3>Select Document Type</h3>
                        <p>We need to verify your identity to ensure a safe marketplace.</p>
                    </div>

                    <div className="id-type-grid">
                        <div className={`id-type-card ${idType === 'passport' ? 'active' : ''}`} onClick={() => setIdType('passport')}>
                            <div className="card-dot"></div>
                            <span>Passport</span>
                        </div>
                        <div className={`id-type-card ${idType === 'license' ? 'active' : ''}`} onClick={() => setIdType('license')}>
                            <div className="card-dot"></div>
                            <span>Driving License</span>
                        </div>
                        <div className={`id-type-card ${idType === 'id_card' ? 'active' : ''}`} onClick={() => setIdType('id_card')}>
                            <div className="card-dot"></div>
                            <span>National ID Card</span>
                        </div>
                    </div>

                    <button className="btn-primary flow-next" onClick={() => setStep(2)}>Continue</button>
                </div>
            )}

            {step === 2 && (
                <div className="flow-step">
                    <div className="step-intro">
                        <h3>Upload Your {idType.replace('_', ' ').toUpperCase()}</h3>
                        <p>Please ensure all details are clearly visible and no edges are cut off.</p>
                    </div>

                    <div className="upload-grid">
                        <div className="upload-zone" onClick={() => handleUpload('front')}>
                            {files.front ? (
                                <div className="upload-success">
                                    <CheckCircle size={32} color="#10b981" />
                                    <span>Front Uploaded</span>
                                </div>
                            ) : (
                                <>
                                    <Camera size={32} />
                                    <span>Upload Front Side</span>
                                </>
                            )}
                        </div>
                        <div className="upload-zone" onClick={() => handleUpload('back')}>
                            {files.back ? (
                                <div className="upload-success">
                                    <CheckCircle size={32} color="#10b981" />
                                    <span>Back Uploaded</span>
                                </div>
                            ) : (
                                <>
                                    <Camera size={32} />
                                    <span>Upload Back Side</span>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="guidelines-box">
                        <h4>Guidelines:</h4>
                        <ul>
                            <li>Clear and readable text</li>
                            <li>No glare or reflection</li>
                            <li>Full document visible</li>
                        </ul>
                    </div>

                    <button className="btn-primary flow-next" onClick={() => setStep(3)} disabled={!files.front}>Submit for Review</button>
                </div>
            )}

            {step === 3 && (
                <div className="flow-step success-view">
                    <div className="success-icon-wrap">
                        <Shield size={48} color="#001C64" />
                    </div>
                    <h3>Document Submitted!</h3>
                    <p>Your identity verification is now being processed. This usually takes 24-48 hours.</p>
                    <button className="btn-primary" onClick={onBack}>Return to Dashboard</button>
                </div>
            )}
        </div>
    );
};

export default IdentityVerificationFlow;

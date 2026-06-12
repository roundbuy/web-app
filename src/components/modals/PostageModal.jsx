import React, { useState, useEffect } from 'react';
import { X, Printer, Download, ExternalLink, QrCode } from 'lucide-react';
import postageService from '../../services/postageService';
import './PostageModal.css';

const PostageModal = ({ isOpen, onClose, orderId }) => {
    const [labelData, setLabelData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isOpen && orderId) {
            fetchLabel();
        }
    }, [isOpen, orderId]);

    const fetchLabel = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await postageService.getLabel(orderId);
            if (res.success) {
                setLabelData(res.data);
            }
        } catch (err) {
            if (err.response?.status === 404) {
                // Not generated yet, try to generate
                generateLabel();
            } else {
                setError('Failed to load postage label');
                console.error(err);
            }
        } finally {
            setLoading(false);
        }
    };

    const generateLabel = async () => {
        setLoading(true);
        try {
            const res = await postageService.generateLabel(orderId);
            if (res.success) {
                setLabelData(res.data);
            }
        } catch (err) {
            setError('Failed to generate postage label');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        if (!labelData?.labelUrl) return;
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        window.open(`${apiUrl}${labelData.labelUrl}`, '_blank');
    };

    if (!isOpen) return null;

    return (
        <div className="postage-modal-overlay">
            <div className="postage-modal-content">
                <div className="postage-modal-header">
                    <h2>Postage & Shipping Label</h2>
                    <button className="close-btn" onClick={onClose}>
                        <X size={24} />
                    </button>
                </div>

                <div className="postage-modal-body">
                    {loading ? (
                        <div className="loading-state">
                            <div className="spinner"></div>
                            <p>Processing your label...</p>
                        </div>
                    ) : error ? (
                        <div className="error-state">
                            <p>{error}</p>
                            <button className="btn-primary" onClick={generateLabel}>Try Again</button>
                        </div>
                    ) : labelData ? (
                        <div className="label-display-area">
                            <div className="label-preview-card">
                                <div className="label-brand">RoundBuy</div>
                                <div className="label-tracking">
                                    <span className="label-text">Tracking Number:</span>
                                    <span className="tracking-code">{labelData.trackingNumber}</span>
                                </div>
                                <div className="label-qr-wrapper">
                                    <img src={labelData.qrCodeData} alt="QR Code" className="label-qr" />
                                    <p className="qr-hint">Scan at drop-off point</p>
                                </div>
                                <div className="label-footer">
                                    <div className="footer-item">
                                        <QrCode size={16} />
                                        <span>Self-Service Label</span>
                                    </div>
                                    <div className="footer-item">
                                        <Printer size={16} />
                                        <span>Ready to Print</span>
                                    </div>
                                </div>
                            </div>

                            <div className="label-actions">
                                <button className="btn-action print" onClick={handlePrint}>
                                    <Printer size={20} />
                                    <span>Print Label (PDF)</span>
                                </button>
                                <button className="btn-action download" onClick={handlePrint}>
                                    <Download size={20} />
                                    <span>Download Label</span>
                                </button>
                                <a 
                                    href={`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}${labelData.labelUrl}`} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="btn-action view"
                                >
                                    <ExternalLink size={20} />
                                    <span>View Original</span>
                                </a>
                            </div>

                            <div className="shipping-instructions">
                                <h3>Instructions:</h3>
                                <ol>
                                    <li>Print the label and attach it securely to your package.</li>
                                    <li>Ensure the QR code is clearly visible and not folded.</li>
                                    <li>Drop off the package at your nearest authorized location.</li>
                                    <li>The buyer will be notified automatically once it's scanned.</li>
                                </ol>
                            </div>
                        </div>
                    ) : (
                        <div className="initial-state">
                            <p>No label generated yet for this order.</p>
                            <button className="btn-primary" onClick={generateLabel}>Generate Label Now</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PostageModal;

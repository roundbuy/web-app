import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import postageService from '../../services/postageService';
import { useAuth } from '../../context/AuthContext';
import {
    Truck, MapPin, Package, Download, QrCode, ArrowRight, CheckCircle,
    RefreshCw, User, Phone, Mail, Building2, Globe, Weight, Ruler,
    ChevronLeft, AlertCircle, Clock, Hash, Box, X
} from 'lucide-react';
import './PostagePage.css';
import UnifiedSidebar from '../../components/layout/UnifiedSidebar';

const COUNTRY_OPTIONS = [
    { code: 'GB', name: 'United Kingdom' }, { code: 'US', name: 'United States' },
    { code: 'AU', name: 'Australia' }, { code: 'CA', name: 'Canada' },
    { code: 'NZ', name: 'New Zealand' }, { code: 'IE', name: 'Ireland' },
    { code: 'FR', name: 'France' }, { code: 'DE', name: 'Germany' },
    { code: 'IT', name: 'Italy' }, { code: 'ES', name: 'Spain' },
    { code: 'NL', name: 'Netherlands' }, { code: 'BE', name: 'Belgium' },
    { code: 'SE', name: 'Sweden' }, { code: 'NO', name: 'Norway' },
    { code: 'DK', name: 'Denmark' }, { code: 'CH', name: 'Switzerland' },
    { code: 'AT', name: 'Austria' }, { code: 'PT', name: 'Portugal' },
    { code: 'PL', name: 'Poland' }, { code: 'JP', name: 'Japan' },
    { code: 'IN', name: 'India' }, { code: 'AE', name: 'UAE' },
    { code: 'SA', name: 'Saudi Arabia' }, { code: 'SG', name: 'Singapore' },
    { code: 'ZA', name: 'South Africa' }, { code: 'BR', name: 'Brazil' },
];

const blankAddress = {
    name: '', phone: '', email: '',
    address_line1: '', address_line2: '', city: '',
    region: '', postcode: '', country: 'United Kingdom', country_code: 'GB'
};

const STATUS_COLORS = {
    created: '#3b82f6', label_generated: '#8b5cf6',
    in_transit: '#f59e0b', delivered: '#10b981',
    returned: '#ef4444', cancelled: '#6b7280'
};

function Toast({ message, type, onClose }) {
    useEffect(() => {
        const t = setTimeout(onClose, 4000);
        return () => clearTimeout(t);
    }, [onClose]);

    return (
        <div className={`postage-toast postage-toast--${type}`}>
            {type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            <span>{message}</span>
            <button onClick={onClose} className="toast-close"><X size={14} /></button>
        </div>
    );
}

const PostagePage = () => {
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [carriers, setCarriers] = useState([]);
    const [shipments, setShipments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('calculator'); // 'calculator' | 'shipments'
    const [toast, setToast] = useState(null);

    // Step-based flow: 1=carrier+weight, 2=sender, 3=receiver, 4=result
    const [step, setStep] = useState(1);

    // Step 1 — rate calculation inputs
    const [calcData, setCalcData] = useState({
        carrier_id: '', origin_country: 'GB', destination_country: 'GB', weight_kg: '0.5'
    });
    const [calculating, setCalculating] = useState(false);
    const [rateResult, setRateResult] = useState(null);

    // Step 2+3 — address forms
    const [senderAddr, setSenderAddr] = useState({ ...blankAddress });
    const [receiverAddr, setReceiverAddr] = useState({ ...blankAddress });

    // Package details
    const [pkgDetails, setPkgDetails] = useState({ length_cm: '', width_cm: '', height_cm: '', package_description: '', declared_value: '' });

    const [generating, setGenerating] = useState(false);
    const [createdShipment, setCreatedShipment] = useState(null);

    const showToast = (message, type = 'success') => setToast({ message, type });

    const loadInitialData = useCallback(async () => {
        try {
            setLoading(true);
            const [cRes, sRes] = await Promise.all([
                postageService.getCarriers(),
                postageService.getShipments()
            ]);
            setCarriers(cRes.data || []);
            setShipments(sRes.data || []);
        } catch (error) {
            console.error('Failed to load postage data:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!isAuthenticated) { navigate('/login?redirect=/postage'); return; }
        loadInitialData();
    }, [isAuthenticated, loadInitialData, navigate]);

    const handleCalculate = async (e) => {
        e.preventDefault();
        if (!calcData.carrier_id) { showToast('Please select a carrier', 'error'); return; }
        try {
            setCalculating(true);
            const res = await postageService.calculateRate(calcData);
            if (res.success && res.data) {
                setRateResult(res.data);
                setStep(2);
            } else {
                showToast(res.message || 'No rate found for this route', 'error');
            }
        } catch (error) {
            showToast('Failed to calculate rate. Check your inputs.', 'error');
        } finally {
            setCalculating(false);
        }
    };

    const handleGenerateShipment = async () => {
        if (!rateResult) return;

        // Validate required sender fields
        if (!senderAddr.name || !senderAddr.address_line1 || !senderAddr.city || !senderAddr.postcode) {
            showToast('Please complete the sender address', 'error'); return;
        }
        if (!receiverAddr.name || !receiverAddr.address_line1 || !receiverAddr.city || !receiverAddr.postcode) {
            showToast('Please complete the receiver address', 'error'); return;
        }

        try {
            setGenerating(true);
            const payload = {
                carrier_id: calcData.carrier_id,
                rate_id: rateResult.id,
                weight_kg: calcData.weight_kg,
                estimated_cost: rateResult.base_price || rateResult.base_rate,
                currency_code: rateResult.currency || 'GBP',
                // Sender
                sender_name: senderAddr.name,
                sender_phone: senderAddr.phone,
                sender_email: senderAddr.email,
                sender_address_line1: senderAddr.address_line1,
                sender_address_line2: senderAddr.address_line2,
                sender_city: senderAddr.city,
                sender_region: senderAddr.region,
                sender_postcode: senderAddr.postcode,
                sender_country: senderAddr.country,
                sender_country_code: senderAddr.country_code,
                // Receiver
                receiver_name: receiverAddr.name,
                receiver_phone: receiverAddr.phone,
                receiver_email: receiverAddr.email,
                receiver_address_line1: receiverAddr.address_line1,
                receiver_address_line2: receiverAddr.address_line2,
                receiver_city: receiverAddr.city,
                receiver_region: receiverAddr.region,
                receiver_postcode: receiverAddr.postcode,
                receiver_country: receiverAddr.country,
                receiver_country_code: receiverAddr.country_code,
                // Package
                length_cm: pkgDetails.length_cm || null,
                width_cm: pkgDetails.width_cm || null,
                height_cm: pkgDetails.height_cm || null,
                package_description: pkgDetails.package_description,
                declared_value: pkgDetails.declared_value || null,
            };

            const res = await postageService.createShipment(payload);
            if (res.success) {
                setCreatedShipment(res.data);
                setStep(4);
                showToast('Shipment created successfully!', 'success');
                loadInitialData();
            } else {
                showToast(res.message || 'Failed to create shipment', 'error');
            }
        } catch (error) {
            showToast('Failed to generate shipment. Please try again.', 'error');
        } finally {
            setGenerating(false);
        }
    };

    const resetForm = () => {
        setStep(1);
        setRateResult(null);
        setCreatedShipment(null);
        setCalcData({ carrier_id: '', origin_country: 'GB', destination_country: 'GB', weight_kg: '0.5' });
        setSenderAddr({ ...blankAddress });
        setReceiverAddr({ ...blankAddress });
        setPkgDetails({ length_cm: '', width_cm: '', height_cm: '', package_description: '', declared_value: '' });
    };

    const updateAddr = (setter, field, value) => setter(prev => ({ ...prev, [field]: value }));
    const handleCountryChange = (setter, code) => {
        const found = COUNTRY_OPTIONS.find(c => c.code === code);
        setter(prev => ({ ...prev, country_code: code, country: found?.name || code }));
    };

    const selectedCarrier = carriers.find(c => String(c.id) === String(calcData.carrier_id));

    return (
        <div className="settings-page-wrapper">
            <div className="settings-layout container">
                {/* Left Sidebar */}
                <UnifiedSidebar currentTabId="postage" />

                {/* Right Content Area */}
                <div className="settings-content-area postage-content-area">
                    {toast && (
                        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
                    )}

                    {/* Header */}
                    <div className="postage-page-header">
                        <div className="postage-header-inner">
                            <div className="postage-title-group">
                                <div className="postage-icon-badge"><Truck size={28} /></div>
                                <div>
                                    <h1>Postage & Shipping</h1>
                                    <p>Calculate rates, create shipments, generate labels & QR codes</p>
                                </div>
                            </div>
                            <div className="postage-tab-switcher">
                                <button
                                    className={`tab-pill ${activeTab === 'calculator' ? 'active' : ''}`}
                                    onClick={() => { setActiveTab('calculator'); resetForm(); }}
                                >
                                    <Package size={16} /> New Shipment
                                </button>
                                <button
                                    className={`tab-pill ${activeTab === 'shipments' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('shipments')}
                                >
                                    <Clock size={16} /> My Shipments {shipments.length > 0 && <span className="pill-badge">{shipments.length}</span>}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="postage-body">
                {activeTab === 'calculator' ? (
                    <div className="postage-flow-container">
                        {/* Progress Steps */}
                        <div className="postage-steps">
                            {['Route & Weight', 'Sender', 'Receiver', 'Label & QR'].map((label, i) => (
                                <div key={i} className={`ps-step ${step === i + 1 ? 'active' : step > i + 1 ? 'done' : ''}`}>
                                    <div className="ps-step-circle">{step > i + 1 ? <CheckCircle size={16} /> : i + 1}</div>
                                    <span>{label}</span>
                                </div>
                            ))}
                        </div>

                        {/* Step 1 — Route & Rate */}
                        {step === 1 && (
                            <div className="postage-card">
                                <div className="postage-card-title">
                                    <Globe size={20} /> Route & Rate Calculator
                                </div>
                                <form onSubmit={handleCalculate} className="postage-form">
                                    <div className="form-group">
                                        <label>Carrier</label>
                                        <select
                                            value={calcData.carrier_id}
                                            onChange={(e) => setCalcData({ ...calcData, carrier_id: e.target.value })}
                                            required
                                        >
                                            <option value="">Select a carrier…</option>
                                            {carriers.map(c => (
                                                <option key={c.id} value={c.id}>{c.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {selectedCarrier?.logo_url && (
                                        <div className="carrier-logo-preview">
                                            <img src={selectedCarrier.logo_url} alt={selectedCarrier.name} />
                                        </div>
                                    )}

                                    <div className="form-row-2">
                                        <div className="form-group">
                                            <label><MapPin size={14} /> Origin Country</label>
                                            <select
                                                value={calcData.origin_country}
                                                onChange={(e) => setCalcData({ ...calcData, origin_country: e.target.value })}
                                            >
                                                {COUNTRY_OPTIONS.map(c => (
                                                    <option key={c.code} value={c.code}>{c.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label><MapPin size={14} /> Destination Country</label>
                                            <select
                                                value={calcData.destination_country}
                                                onChange={(e) => setCalcData({ ...calcData, destination_country: e.target.value })}
                                            >
                                                {COUNTRY_OPTIONS.map(c => (
                                                    <option key={c.code} value={c.code}>{c.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label><Weight size={14} /> Package Weight (kg)</label>
                                        <input
                                            type="number" min="0.001" step="0.001"
                                            value={calcData.weight_kg}
                                            onChange={(e) => setCalcData({ ...calcData, weight_kg: e.target.value })}
                                            required placeholder="e.g. 0.5"
                                        />
                                    </div>

                                    <div className="form-row-3 pkg-dims">
                                        <div className="form-group">
                                            <label><Ruler size={14} /> Length (cm)</label>
                                            <input type="number" min="1" step="0.1"
                                                value={pkgDetails.length_cm}
                                                onChange={e => setPkgDetails(p => ({ ...p, length_cm: e.target.value }))}
                                                placeholder="L"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label><Ruler size={14} /> Width (cm)</label>
                                            <input type="number" min="1" step="0.1"
                                                value={pkgDetails.width_cm}
                                                onChange={e => setPkgDetails(p => ({ ...p, width_cm: e.target.value }))}
                                                placeholder="W"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label><Ruler size={14} /> Height (cm)</label>
                                            <input type="number" min="1" step="0.1"
                                                value={pkgDetails.height_cm}
                                                onChange={e => setPkgDetails(p => ({ ...p, height_cm: e.target.value }))}
                                                placeholder="H"
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label><Box size={14} /> Package Description (optional)</label>
                                        <input type="text"
                                            value={pkgDetails.package_description}
                                            onChange={e => setPkgDetails(p => ({ ...p, package_description: e.target.value }))}
                                            placeholder="e.g. Clothing, electronics…"
                                        />
                                    </div>

                                    <button type="submit" className="btn-postage-primary" disabled={calculating}>
                                        {calculating ? <><RefreshCw className="spin-icon" size={18} /> Calculating…</> : <>Calculate Rate <ArrowRight size={18} /></>}
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* Step 2 — Sender Address */}
                        {step === 2 && (
                            <div className="postage-card">
                                {rateResult && (
                                    <div className="rate-summary-banner">
                                        <span className="rate-service">{rateResult.service_name}</span>
                                        <span className="rate-cost">£{(rateResult.base_price || rateResult.base_rate || 0).toFixed(2)}</span>
                                        <span className="rate-days">{rateResult.delivery_days_min}–{rateResult.delivery_days_max || rateResult.estimated_days} days</span>
                                    </div>
                                )}
                                <div className="postage-card-title"><User size={20} /> Sender Details</div>
                                <div className="postage-form">
                                    <AddressForm
                                        data={senderAddr}
                                        onChange={(f, v) => updateAddr(setSenderAddr, f, v)}
                                        onCountryChange={(code) => handleCountryChange(setSenderAddr, code)}
                                    />
                                    <div className="form-nav-row">
                                        <button className="btn-postage-outline" onClick={() => setStep(1)}>
                                            <ChevronLeft size={16} /> Back
                                        </button>
                                        <button className="btn-postage-primary" onClick={() => {
                                            if (!senderAddr.name || !senderAddr.address_line1 || !senderAddr.city || !senderAddr.postcode) {
                                                showToast('Please fill in required sender fields', 'error'); return;
                                            }
                                            setStep(3);
                                        }}>
                                            Next: Receiver <ArrowRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 3 — Receiver Address */}
                        {step === 3 && (
                            <div className="postage-card">
                                {rateResult && (
                                    <div className="rate-summary-banner">
                                        <span className="rate-service">{rateResult.service_name}</span>
                                        <span className="rate-cost">£{(rateResult.base_price || rateResult.base_rate || 0).toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="postage-card-title"><MapPin size={20} /> Receiver Details</div>
                                <div className="postage-form">
                                    <AddressForm
                                        data={receiverAddr}
                                        onChange={(f, v) => updateAddr(setReceiverAddr, f, v)}
                                        onCountryChange={(code) => handleCountryChange(setReceiverAddr, code)}
                                    />
                                    <div className="form-group">
                                        <label>Declared Value (£, optional)</label>
                                        <input type="number" min="0" step="0.01"
                                            value={pkgDetails.declared_value}
                                            onChange={e => setPkgDetails(p => ({ ...p, declared_value: e.target.value }))}
                                            placeholder="e.g. 50.00"
                                        />
                                    </div>
                                    <div className="form-nav-row">
                                        <button className="btn-postage-outline" onClick={() => setStep(2)}>
                                            <ChevronLeft size={16} /> Back
                                        </button>
                                        <button className="btn-postage-success" onClick={handleGenerateShipment} disabled={generating}>
                                            {generating ? <><RefreshCw className="spin-icon" size={18} /> Generating…</> : <><QrCode size={18} /> Generate Label & QR</>}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 4 — Result */}
                        {step === 4 && createdShipment && (
                            <div className="postage-card success-card">
                                <div className="success-icon-ring"><CheckCircle size={48} /></div>
                                <h2>Shipment Created!</h2>

                                <div className="tracking-display">
                                    <Hash size={18} />
                                    <span className="tracking-number">{createdShipment.tracking_number}</span>
                                </div>

                                {createdShipment.qr_code_data && (
                                    <div className="qr-display">
                                        <p className="qr-label">Scan to track your shipment</p>
                                        <img src={createdShipment.qr_code_data} alt="QR Code" className="qr-image" />
                                    </div>
                                )}

                                <div className="shipment-result-actions">
                                    {createdShipment.label_url && (
                                        <a
                                            href={`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}${createdShipment.label_url}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="btn-postage-primary"
                                        >
                                            <Download size={18} /> Download Label (PDF)
                                        </a>
                                    )}
                                    {createdShipment.qr_code_data && (
                                        <a
                                            href={createdShipment.qr_code_data}
                                            download={`qr_${createdShipment.tracking_number}.png`}
                                            className="btn-postage-outline"
                                        >
                                            <QrCode size={18} /> Save QR Code
                                        </a>
                                    )}
                                </div>

                                <button className="btn-postage-outline reset-btn" onClick={resetForm}>
                                    <RefreshCw size={16} /> Create Another Shipment
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    /* Shipments Tab */
                    <div className="postage-shipments-section">
                        <div className="shipments-header">
                            <h2>My Shipments</h2>
                            <button className="btn-postage-outline btn-sm" onClick={loadInitialData}>
                                <RefreshCw size={14} /> Refresh
                            </button>
                        </div>

                        {loading ? (
                            <div className="postage-loading"><RefreshCw className="spin-icon" size={32} /><p>Loading shipments…</p></div>
                        ) : shipments.length === 0 ? (
                            <div className="postage-empty">
                                <Truck size={64} />
                                <h3>No shipments yet</h3>
                                <p>Create your first shipment using the New Shipment tab.</p>
                                <button className="btn-postage-primary" onClick={() => setActiveTab('calculator')}>
                                    <Package size={16} /> Create Shipment
                                </button>
                            </div>
                        ) : (
                            <div className="shipments-grid">
                                {shipments.map(shipment => (
                                    <div key={shipment.id} className="shipment-card">
                                        <div className="shipment-card-header">
                                            <div className="shipment-tracking">
                                                <Hash size={14} />
                                                <span>{shipment.tracking_number}</span>
                                            </div>
                                            <span
                                                className="shipment-status-badge"
                                                style={{ backgroundColor: STATUS_COLORS[shipment.status] || '#6b7280' }}
                                            >
                                                {shipment.status?.replace('_', ' ')}
                                            </span>
                                        </div>

                                        <div className="shipment-card-meta">
                                            <div className="meta-row">
                                                <Truck size={14} />
                                                <span>{shipment.carrier_name} — {shipment.service_name}</span>
                                            </div>
                                            {shipment.sender_city && shipment.receiver_city && (
                                                <div className="meta-row">
                                                    <MapPin size={14} />
                                                    <span>{shipment.sender_city} → {shipment.receiver_city}</span>
                                                </div>
                                            )}
                                            <div className="meta-row">
                                                <Weight size={14} />
                                                <span>{shipment.weight_kg} kg</span>
                                            </div>
                                            {shipment.estimated_cost > 0 && (
                                                <div className="meta-row shipment-cost">
                                                    <span>£{parseFloat(shipment.estimated_cost).toFixed(2)}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* QR Code mini display */}
                                        {shipment.qr_code_data && (
                                            <div className="shipment-qr-mini">
                                                <img src={shipment.qr_code_data} alt="QR" />
                                            </div>
                                        )}

                                        <div className="shipment-card-actions">
                                            {shipment.label_url && (
                                                <a
                                                    href={`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}${shipment.label_url}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="action-chip"
                                                >
                                                    <Download size={14} /> Label
                                                </a>
                                            )}
                                            {shipment.qr_code_data && (
                                                <a
                                                    href={shipment.qr_code_data}
                                                    download={`qr_${shipment.tracking_number}.png`}
                                                    className="action-chip"
                                                >
                                                    <QrCode size={14} /> QR Code
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
                </div>
            </div>
        </div>
    );
};

// Reusable address form component
function AddressForm({ data, onChange, onCountryChange }) {
    return (
        <>
            <div className="form-row-2">
                <div className="form-group">
                    <label><User size={14} /> Full Name *</label>
                    <input type="text" value={data.name} onChange={e => onChange('name', e.target.value)}
                        placeholder="John Smith" required />
                </div>
                <div className="form-group">
                    <label><Phone size={14} /> Phone</label>
                    <input type="tel" value={data.phone} onChange={e => onChange('phone', e.target.value)}
                        placeholder="+44 7700 000000" />
                </div>
            </div>
            <div className="form-group">
                <label><Mail size={14} /> Email</label>
                <input type="email" value={data.email} onChange={e => onChange('email', e.target.value)}
                    placeholder="john@example.com" />
            </div>
            <div className="form-group">
                <label><Building2 size={14} /> Address Line 1 *</label>
                <input type="text" value={data.address_line1} onChange={e => onChange('address_line1', e.target.value)}
                    placeholder="123 Main Street" required />
            </div>
            <div className="form-group">
                <label>Address Line 2 (optional)</label>
                <input type="text" value={data.address_line2} onChange={e => onChange('address_line2', e.target.value)}
                    placeholder="Flat 2B, Floor 3…" />
            </div>
            <div className="form-row-2">
                <div className="form-group">
                    <label>City *</label>
                    <input type="text" value={data.city} onChange={e => onChange('city', e.target.value)}
                        placeholder="London" required />
                </div>
                <div className="form-group">
                    <label>Region / County</label>
                    <input type="text" value={data.region} onChange={e => onChange('region', e.target.value)}
                        placeholder="Greater London" />
                </div>
            </div>
            <div className="form-row-2">
                <div className="form-group">
                    <label>Postcode *</label>
                    <input type="text" value={data.postcode} onChange={e => onChange('postcode', e.target.value)}
                        placeholder="SW1A 1AA" required />
                </div>
                <div className="form-group">
                    <label><Globe size={14} /> Country *</label>
                    <select value={data.country_code} onChange={e => onCountryChange(e.target.value)}>
                        {COUNTRY_OPTIONS.map(c => (
                            <option key={c.code} value={c.code}>{c.name}</option>
                        ))}
                    </select>
                </div>
            </div>
        </>
    );
}

export default PostagePage;

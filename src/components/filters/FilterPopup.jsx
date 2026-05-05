import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

import './FilterPopup.css';
import { X, Info } from 'lucide-react';
import MapView from '../map/MapView';
import { CONDITION_INFO } from '../../constants/filterDescriptions';

const FilterPopup = ({ 
    type, 
    isOpen, 
    onClose, 
    onApply, 
    currentValues, 
    options,
    userLocation,
    mapCenter,
    userLocations,
    selectedLocation,
    onLocationChange
}) => {
    const [tempValues, setTempValues] = useState(currentValues || []);
    const [conditionModal, setConditionModal] = useState(false);

    useEffect(() => {
        setTempValues(currentValues || []);
    }, [currentValues, isOpen]);

    if (!isOpen) return null;

    const isSingleSelect = type === 'category' || type === 'distance'; // Activity can be multi

    const handleToggle = (id) => {
        if (isSingleSelect) {
            setTempValues([id]);
        } else {
            setTempValues(prev =>
                prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]
            );
        }
    };

    const handleApply = () => {
        onApply(tempValues);
    };

    const handleClear = () => {
        setTempValues([]);
    };

    const renderPriceSlider = () => {
        const min = 0;
        const max = 5000;
        const currentMin = tempValues[0] === null || tempValues[0] === undefined ? min : Number(tempValues[0]);
        const currentMax = tempValues[1] === null || tempValues[1] === undefined ? max : Number(tempValues[1]);

        return (
            <div className="dual-slider-container">
                <input 
                    type="range" 
                    min={min} 
                    max={max} 
                    value={currentMin} 
                    onChange={e => {
                        const val = Math.min(Number(e.target.value), currentMax - 100);
                        setTempValues([val, currentMax]);
                    }}
                    className="thumb thumb-left" 
                    style={{ zIndex: currentMin > max / 2 ? 5 : 4 }}
                />
                <input 
                    type="range" 
                    min={min} 
                    max={max} 
                    value={currentMax} 
                    onChange={e => {
                        const val = Math.max(Number(e.target.value), currentMin + 100);
                        setTempValues([currentMin, val]);
                    }}
                    className="thumb thumb-right" 
                    style={{ zIndex: currentMax < max / 2 ? 5 : 4 }}
                />
                <div className="slider-track"></div>
                <div className="slider-range" style={{ 
                    left: `${(currentMin / max) * 100}%`, 
                    width: `${((currentMax - currentMin) / max) * 100}%` 
                }}></div>
            </div>
        );
    };

    const renderContent = () => {
        if (type === 'distance') {
            const currentDist = tempValues[0] || 100;
            return (
                <div className="filter-options-content distance-content">
                    <div className="distance-map-placeholder">
                        <MapView 
                            items={[]}
                            userLocation={userLocation}
                            center={mapCenter || userLocation || { lat: 26.77777, lng: 81.0817 }}
                            userLocations={userLocations}
                            selectedLocation={selectedLocation}
                            onLocationChange={onLocationChange}
                            radius={currentDist}
                            zoom={10}
                        />
                    </div>
                    <div className="distance-slider-wrapper">
                        <div className="distance-value">{currentDist >= 100 ? 'Unlimited' : `${currentDist} km`}</div>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            step="1"
                            value={currentDist}
                            onChange={(e) => setTempValues([parseFloat(e.target.value)])}
                            className="range-slider"
                        />
                        <div className="slider-labels">
                            <span>0 km</span>
                            <span>Unlimited</span>
                        </div>
                    </div>
                </div>
            );
        }

        if (type === 'price') {
            const minDisp = tempValues[0] === null || tempValues[0] === undefined ? 0 : tempValues[0];
            const maxDisp = tempValues[1] === null || tempValues[1] === undefined ? 'Max' : `£${tempValues[1]}`;
            
            return (
                <div className="filter-options-content price-content">
                    <div className="price-value-display">
                        £{minDisp} - {maxDisp === 'Max' ? 'Max' : maxDisp}
                    </div>
                    {renderPriceSlider()}
                    <div className="slider-labels" style={{ width: '100%', marginTop: '-30px' }}>
                        <span>£0</span>
                        <span>£5000+</span>
                    </div>
                </div>
            );
        }

        // Default List view
        return (
            <div className="filter-options-list">
                {/* Add "All" option at the top */}
                <div 
                    className="list-option-item"
                    onClick={() => setTempValues([])}
                >
                    <span className="option-name" style={{ fontWeight: tempValues.length === 0 ? 600 : 500 }}>All</span>
                    <div className={`checkbox-box ${tempValues.length === 0 ? 'checked' : ''}`}>
                        {tempValues.length === 0 && <X size={14} strokeWidth={3} />}
                    </div>
                </div>

                {options && options.map(opt => {
                    const isSelected = tempValues.includes(opt.id);
                    return (
                        <div key={opt.id}
                            className="list-option-item"
                            onClick={() => handleToggle(opt.id)}
                        >
                            <span className="option-name" style={{ fontWeight: isSelected ? 600 : 500 }}>{opt.name}</span>
                            <div className={`checkbox-box ${isSelected ? 'checked' : ''}`}>
                                {isSelected && <X size={14} strokeWidth={3} />}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <>
        <div className="filter-popup-overlay" onClick={onClose}>
            <div className="filter-popup-container" onClick={e => e.stopPropagation()}>
                <div className="filter-popup-header">
                    <button className="filter-close-btn" onClick={onClose}>
                        <X size={24} />
                    </button>
                    <div className="header-bottom-row">
                        <div className="header-title-row">
                            <h2 className="title">{type.replace('_', ' ').toUpperCase()}</h2>
                            {type === 'condition' && (
                                <button
                                    className="fp-condition-info-btn"
                                    onClick={(e) => { e.stopPropagation(); setConditionModal(true); }}
                                    title="About Conditions"
                                >
                                    <Info size={16} />
                                </button>
                            )}
                        </div>
                        <button className="clear-btn" onClick={handleClear}>
                            CLEAR
                        </button>
                    </div>
                </div>

                <div className="filter-popup-body">
                    {renderContent()}
                </div>

                <div className="filter-popup-footer">
                    <button className="btn-primary" onClick={handleApply}>
                        {type === 'price' || type === 'distance' ? 'Use' : 'Show results'}
                    </button>
                    <div className="footer-copyright">
                        © 2020-2025 RoundBuy Inc ®
                    </div>
                </div>
            </div>
        </div>

        {/* Condition Info Modal — rendered via portal to escape filter overlay stacking context */}
        {conditionModal && createPortal(
            <div className="info-modal-overlay" onClick={() => setConditionModal(false)}>
                <div className="info-modal-card" onClick={e => e.stopPropagation()}>
                    <div className="info-modal-header">
                        <h3 className="info-modal-title">{CONDITION_INFO.title}</h3>
                        <button className="info-modal-close" onClick={() => setConditionModal(false)}>
                            <X size={20} />
                        </button>
                    </div>
                    <div className="info-modal-body">
                        <p>{CONDITION_INFO.intro}</p>
                        <p className="info-modal-subtitle"><strong>{CONDITION_INFO.subtitle}</strong></p>
                        {CONDITION_INFO.grades.map(g => (
                            <div key={g.name} className="info-modal-grade">
                                <strong>{g.name}:</strong>
                                <span> {g.desc}</span>
                            </div>
                        ))}
                        <p className="info-modal-footer-text">{CONDITION_INFO.footer}</p>
                    </div>
                    <button className="info-modal-got-it" onClick={() => setConditionModal(false)}>
                        Got it
                    </button>
                </div>
            </div>,
            document.body
        )}
    </>
    );
};

export default FilterPopup;

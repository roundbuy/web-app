import React, { useState, useEffect } from 'react';
import './FilterPopup.css';
import { X } from 'lucide-react';

const FilterPopup = ({ type, isOpen, onClose, onApply, currentValues, options }) => {
    const [tempValues, setTempValues] = useState(currentValues || []);

    useEffect(() => {
        setTempValues(currentValues || []);
    }, [currentValues, isOpen]);

    if (!isOpen) return null;

    const handleToggle = (id) => {
        if (type === 'distance' || type === 'price') {
            // Single select for some types
            setTempValues([id]);
        } else {
            // Multi select for category, activity, condition, gender
            setTempValues(prev =>
                prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]
            );
        }
    };

    const renderContent = () => {
        switch (type) {
            case 'distance':
                return (
                    <div className="filter-options-list">
                        {[1, 2, 5, 10, 20, 50, 100].map(val => (
                            <div
                                key={val}
                                className={`filter-option-item ${tempValues.includes(val) ? 'selected' : ''}`}
                                onClick={() => setTempValues([val])}
                            >
                                {val} km
                            </div>
                        ))}
                    </div>
                );
            case 'price':
                return (
                    <div className="price-filter-content">
                        <div className="price-inputs">
                            <input
                                type="number"
                                placeholder="Min"
                                value={tempValues[0] || ''}
                                onChange={e => setTempValues([e.target.value, tempValues[1]])}
                            />
                            <span>-</span>
                            <input
                                type="number"
                                placeholder="Max"
                                value={tempValues[1] || ''}
                                onChange={e => setTempValues([tempValues[0], e.target.value])}
                            />
                        </div>
                    </div>
                );
            default:
                return (
                    <div className="filter-options-list">
                        {options && options.map(opt => (
                            <div
                                key={opt.id}
                                className={`filter-option-item ${tempValues.includes(opt.id) ? 'selected' : ''}`}
                                onClick={() => handleToggle(opt.id)}
                            >
                                {opt.name}
                            </div>
                        ))}
                    </div>
                );
        }
    };

    return (
        <div className="filter-popup-overlay" onClick={onClose}>
            <div className="filter-popup-container" onClick={e => e.stopPropagation()}>
                <div className="filter-popup-header">
                    <h2>{type.charAt(0).toUpperCase() + type.slice(1)}</h2>
                    <button className="close-btn" onClick={onClose}>
                        <X size={24} />
                    </button>
                </div>
                <div className="filter-popup-body">
                    {renderContent()}
                </div>
                <div className="filter-popup-footer">
                    <button className="btn-secondary" onClick={() => setTempValues([])}>Clear</button>
                    <button className="btn-primary" onClick={() => onApply(tempValues)}>Apply</button>
                </div>
            </div>
        </div>
    );
};

export default FilterPopup;

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import './DistanceFilterModal.css';

const DistanceFilterModal = ({ visible, onClose, filters, onUpdateFilters }) => {
    const [selectedRadius, setSelectedRadius] = useState(50);

    const distanceOptions = [1, 2, 5, 10, 20, 30, 40, 50];

    useEffect(() => {
        if (visible) {
            setSelectedRadius(filters.radius || 50);
        }
    }, [visible, filters]);

    const handleApply = () => {
        onUpdateFilters({
            ...filters,
            radius: selectedRadius,
        });
        onClose();
    };

    const handleClear = () => {
        setSelectedRadius(50);
        onUpdateFilters({
            ...filters,
            radius: 50,
        });
        onClose();
    };

    if (!visible) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content distance-filter-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <button className="modal-close-btn" onClick={onClose}>
                        <X size={24} />
                    </button>
                    <h2 className="modal-title">DISTANCE</h2>
                    {selectedRadius !== 50 && (
                        <button className="clear-all-btn" onClick={handleClear}>
                            Clear
                        </button>
                    )}
                </div>

                <div className="modal-body">
                    <div className="distance-options">
                        {distanceOptions.map((distance) => (
                            <button
                                key={distance}
                                className={`distance-option ${selectedRadius === distance ? 'selected' : ''}`}
                                onClick={() => setSelectedRadius(distance)}
                            >
                                <span className="distance-value">{distance} km</span>
                                {selectedRadius === distance && (
                                    <span className="checkmark">✓</span>
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="distance-info">
                        <p className="info-text">
                            Search for items within <strong>{selectedRadius} km</strong> of your location.
                        </p>
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="apply-btn" onClick={handleApply}>
                        Apply
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DistanceFilterModal;

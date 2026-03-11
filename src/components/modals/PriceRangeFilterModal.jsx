import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import './PriceRangeFilterModal.css';

const PriceRangeFilterModal = ({ visible, onClose, filters, onUpdateFilters }) => {
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    useEffect(() => {
        if (visible) {
            setMinPrice(filters.min_price || '');
            setMaxPrice(filters.max_price || '');
        }
    }, [visible, filters]);

    const handleApply = () => {
        onUpdateFilters({
            ...filters,
            min_price: minPrice ? parseFloat(minPrice) : null,
            max_price: maxPrice ? parseFloat(maxPrice) : null,
        });
        onClose();
    };

    const handleClear = () => {
        setMinPrice('');
        setMaxPrice('');
        onUpdateFilters({
            ...filters,
            min_price: null,
            max_price: null,
        });
        onClose();
    };

    if (!visible) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content price-filter-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <button className="modal-close-btn" onClick={onClose}>
                        <X size={24} />
                    </button>
                    <h2 className="modal-title">PRICE RANGE</h2>
                    {(minPrice || maxPrice) && (
                        <button className="clear-all-btn" onClick={handleClear}>
                            Clear
                        </button>
                    )}
                </div>

                <div className="modal-body">
                    <div className="price-inputs">
                        <div className="price-input-group">
                            <label className="price-label">Min Price (£)</label>
                            <input
                                type="number"
                                className="price-input"
                                placeholder="0"
                                value={minPrice}
                                onChange={(e) => setMinPrice(e.target.value)}
                                min="0"
                            />
                        </div>

                        <div className="price-separator">-</div>

                        <div className="price-input-group">
                            <label className="price-label">Max Price (£)</label>
                            <input
                                type="number"
                                className="price-input"
                                placeholder="No limit"
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                                min="0"
                            />
                        </div>
                    </div>

                    <div className="price-presets">
                        <h3 className="presets-title">Quick Ranges</h3>
                        <div className="preset-buttons">
                            <button className="preset-btn" onClick={() => { setMinPrice('0'); setMaxPrice('10'); }}>
                                £0 - £10
                            </button>
                            <button className="preset-btn" onClick={() => { setMinPrice('10'); setMaxPrice('50'); }}>
                                £10 - £50
                            </button>
                            <button className="preset-btn" onClick={() => { setMinPrice('50'); setMaxPrice('100'); }}>
                                £50 - £100
                            </button>
                            <button className="preset-btn" onClick={() => { setMinPrice('100'); setMaxPrice(''); }}>
                                £100+
                            </button>
                        </div>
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

export default PriceRangeFilterModal;

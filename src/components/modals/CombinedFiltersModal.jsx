import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import './CombinedFiltersModal.css';

const CombinedFiltersModal = ({
    visible,
    onClose,
    filters,
    onUpdateFilters,
    onOpenCategoryModal,
    onOpenDistanceModal,
    onOpenPriceModal
}) => {
    const [tempFilters, setTempFilters] = useState({
        buy: false,
        sell: false,
        wanted: false,
        service: false,
        community: false,
        giveaway: false,
    });

    useEffect(() => {
        if (visible) {
            setTempFilters({
                buy: filters.activity_id === 'buy',
                sell: filters.activity_id === 'sell',
                wanted: filters.activity_id === 'wanted',
                service: filters.activity_id === 'service',
                community: filters.activity_id === 'community',
                giveaway: filters.activity_id === 'giveaway',
            });
        }
    }, [visible, filters]);

    const handleActivityToggle = (activity) => {
        setTempFilters(prev => ({
            ...prev,
            [activity]: !prev[activity]
        }));
    };

    const handleClearAll = () => {
        setTempFilters({
            buy: false,
            sell: false,
            wanted: false,
            service: false,
            community: false,
            giveaway: false,
        });

        onUpdateFilters({
            ...filters,
            activity_id: null,
            category_id: null,
            subcategory_id: null,
            condition_id: null,
            min_price: null,
            max_price: null,
            radius: 50,
        });

        onClose();
    };

    const handleApply = () => {
        const activeActivities = Object.keys(tempFilters).filter(key => tempFilters[key]);
        const activity_id = activeActivities.length === 1 ? activeActivities[0] : null;

        onUpdateFilters({
            ...filters,
            activity_id,
        });
        onClose();
    };

    const hasActiveFilters = () => {
        return Object.values(tempFilters).some(value => value) ||
            filters.category_id ||
            filters.min_price ||
            filters.max_price ||
            (filters.radius && filters.radius !== 50);
    };

    if (!visible) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content combined-filters-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <button className="modal-close-btn" onClick={onClose}>
                        <X size={24} />
                    </button>
                    <h2 className="modal-title">FILTERS</h2>
                    {hasActiveFilters() && (
                        <button className="clear-all-btn" onClick={handleClearAll}>
                            Clear all
                        </button>
                    )}
                </div>

                <div className="modal-body">
                    {/* Activity Type Section */}
                    <div className="filter-section">
                        <h3 className="section-title">Activity Type</h3>
                        <div className="filter-list">
                            {['buy', 'sell', 'wanted', 'service', 'community', 'giveaway'].map((activity) => (
                                <div key={activity} className="filter-option">
                                    <label className="filter-label">{activity.charAt(0).toUpperCase() + activity.slice(1)}</label>
                                    <label className="switch">
                                        <input
                                            type="checkbox"
                                            checked={tempFilters[activity]}
                                            onChange={() => handleActivityToggle(activity)}
                                        />
                                        <span className="slider"></span>
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Other Filters Section */}
                    <div className="filter-section">
                        <h3 className="section-title">Other Filters</h3>

                        <button
                            className="additional-filter"
                            onClick={() => {
                                onClose();
                                onOpenCategoryModal();
                            }}
                        >
                            <div className="filter-info">
                                <span className="filter-name">Category</span>
                                {filters.category_id && (
                                    <span className="filter-value">{filters.category_id}</span>
                                )}
                            </div>
                            <span className="chevron">›</span>
                        </button>

                        <button
                            className="additional-filter"
                            onClick={() => {
                                onClose();
                                onOpenDistanceModal();
                            }}
                        >
                            <div className="filter-info">
                                <span className="filter-name">Distance</span>
                                {filters.radius && filters.radius !== 50 && (
                                    <span className="filter-value">{filters.radius} km</span>
                                )}
                            </div>
                            <span className="chevron">›</span>
                        </button>

                        <button
                            className="additional-filter"
                            onClick={() => {
                                onClose();
                                onOpenPriceModal();
                            }}
                        >
                            <div className="filter-info">
                                <span className="filter-name">Price Range</span>
                                {(filters.min_price || filters.max_price) && (
                                    <span className="filter-value">
                                        £{filters.min_price || '0'} - {filters.max_price ? `£${filters.max_price}` : 'No limit'}
                                    </span>
                                )}
                            </div>
                            <span className="chevron">›</span>
                        </button>
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="apply-btn" onClick={handleApply}>
                        Apply Filters
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CombinedFiltersModal;

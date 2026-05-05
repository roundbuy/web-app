import React from 'react';
import { X } from 'lucide-react';
import './CombinedFiltersModal.css';

const CombinedFiltersModal = ({
    visible,
    onClose,
    filters,
    onUpdateFilters,
    filterOptions,
    onOpenModal
}) => {
    if (!visible) return null;

    const handleClearAll = () => {
        onUpdateFilters({
            ...filters,
            activity_id: [],
            category_id: null,
            condition_id: [],
            gender_id: [],
            age_id: [],
            size_id: [],
            colour_id: [],
            measurement_unit_id: [],
            min_price: null,
            max_price: null,
            radius: 100, // unlimited
        });
    };

    const hasActiveFilters = () => {
        return filters.activity_id.length > 0 ||
            filters.category_id ||
            filters.condition_id.length > 0 ||
            filters.gender_id.length > 0 ||
            filters.age_id.length > 0 ||
            filters.size_id.length > 0 ||
            filters.colour_id.length > 0 ||
            filters.measurement_unit_id.length > 0 ||
            filters.min_price ||
            filters.max_price ||
            (filters.radius && filters.radius < 100);
    };

    const getFilterLabel = (type) => {
        const getNames = (ids, optionList) => {
            if (!ids || ids.length === 0) return 'All';
            if (!optionList) return 'All'; // Fallback if options not loaded
            const names = ids.map(id => {
                const opt = optionList.find(o => String(o.id) === String(id));
                return opt ? opt.name : id;
            });
            if (names.length === 1) return names[0];
            return names.join(', ');
        };

        switch (type) {
            case 'activity':
                if (!filters.activity_id || filters.activity_id.length === 0) return 'All';
                return getNames(filters.activity_id, filterOptions?.activities);
            case 'category':
                if (!filters.category_id) return 'All';
                const cat = filterOptions?.categories?.find(c => String(c.id) === String(filters.category_id));
                return cat ? cat.name : filters.category_id;
            case 'distance':
                return !filters.radius || filters.radius >= 100 ? 'All' : `${filters.radius} km`;
            case 'price':
                if (!filters.min_price && !filters.max_price) return 'All';
                return `£${filters.min_price || 0}-£${filters.max_price || ''}`;
            case 'condition':
                return getNames(filters.condition_id, filterOptions?.conditions);
            case 'gender':
                return getNames(filters.gender_id, filterOptions?.genders);
            case 'age':
                return getNames(filters.age_id, filterOptions?.ages);
            case 'size':
                return getNames(filters.size_id, filterOptions?.sizes);
            case 'colour':
                return getNames(filters.colour_id, filterOptions?.colours);
            case 'measurement_unit':
                return getNames(filters.measurement_unit_id, filterOptions?.measurement_units);
            default:
                return 'All';
        }
    };

    const filterRows = [
        { id: 'activity', label: 'Activity' },
        { id: 'category', label: 'Category' },
        { id: 'distance', label: 'Distance' },
        { id: 'price', label: 'Price' },
        { id: 'condition', label: 'Condition' },
        { id: 'gender', label: 'Gender' },
        { id: 'age', label: 'Age' },
        { id: 'size', label: 'Size' },
        { id: 'colour', label: 'Colour' },
        { id: 'measurement_unit', label: 'Measurement unit' },
    ];

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content combined-filters-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <button className="modal-close-btn" onClick={onClose}>
                        <X size={24} />
                    </button>
                    <div className="header-bottom-row">
                        <h2 className="modal-title">FILTER</h2>
                        <button className="clear-all-btn" onClick={handleClearAll} style={{ opacity: hasActiveFilters() ? 1 : 0.5 }}>
                            CLEAR
                        </button>
                    </div>
                </div>

                <div className="modal-body filter-rows-list">
                    {filterRows.map(row => {
                        const valueLabel = getFilterLabel(row.id);
                        const isValueActive = valueLabel !== 'All';
                        return (
                            <button
                                key={row.id}
                                className="filter-row-btn"
                                onClick={() => onOpenModal(row.id === 'measurement_unit' ? 'measurement_unit' : row.id)}
                            >
                                <span className="filter-row-name">{row.label}</span>
                                <span className={`filter-row-value ${isValueActive ? 'active' : ''}`}>
                                    {valueLabel}
                                </span>
                                <div className="filter-row-value-container">

                                    <span className="chevron">&gt;</span>
                                </div>
                            </button>
                        );
                    })}
                </div>

                <div className="modal-footer">
                    <button className="apply-btn" onClick={onClose}>
                        Show results
                    </button>
                    <div className="footer-copyright">
                        © 2020-2025 RoundBuy Inc ®
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CombinedFiltersModal;

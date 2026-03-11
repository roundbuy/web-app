import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import './FilterChipBar.css';

const FilterChipBar = ({ onFilterPress, activeFilters = {}, hitsCount = 0 }) => {
    const chips = [
        { id: 'distance', label: 'Distance' },
        { id: 'category', label: 'Category' },
        { id: 'price', label: 'Price' },
        { id: 'gender', label: 'Gender' },
        { id: 'activity', label: 'Activity' },
        { id: 'condition', label: 'Condition' },
    ];

    return (
        <div className="filter-chip-bar">
            <div className="container filter-chip-container">
                <button className="filter-main-btn" onClick={() => onFilterPress('all')}>
                    <SlidersHorizontal size={18} />
                    <span>Filter</span>
                </button>

                <div className="filter-chips-scroll">
                    {chips.map(chip => (
                        <button
                            key={chip.id}
                            className={`filter-chip ${activeFilters[chip.id] || (activeFilters.radius && chip.id === 'distance') ? 'active' : ''}`}
                            onClick={() => onFilterPress(chip.id)}
                        >
                            {chip.label}
                        </button>
                    ))}
                </div>

                <div className="search-results-info">
                    <span>hits {hitsCount} in {activeFilters.radius || 2.5}km</span>
                    <div className="info-icon">?</div>
                </div>
            </div>
        </div>
    );
};

export default FilterChipBar;

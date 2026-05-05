import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './FilterChipBar.css';

const FilterChipBar = ({ onFilterPress, activeFilters = {}, hitsCount = 0 }) => {
    const navigate = useNavigate();
    const chips = [
        { id: 'distance', label: 'Distance' },
        { id: 'category', label: 'Category' },
        { id: 'price', label: 'Price' },
        { id: 'gender', label: 'Gender' },
        { id: 'activity', label: 'Activity' },
        { id: 'condition', label: 'Condition' },
    ];

    return (
        <div id="tour-filter-chips" className="filter-chip-bar">
            <div className="container-full filter-chip-container">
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

                <div className="search-results-actions">
                    <button className="add-product-btn" onClick={() => navigate('/add-product')}>
                        + Add Product
                    </button>

                </div>
            </div>
        </div>
    );
};

export default FilterChipBar;

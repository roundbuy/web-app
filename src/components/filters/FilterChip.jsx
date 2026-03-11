import React from 'react';
import { Filter } from 'lucide-react';
import './FilterChip.css';

const FilterChip = ({ label, icon: Icon, isActive, onClick, badge }) => {
    return (
        <button
            className={`filter-chip ${isActive ? 'active' : ''}`}
            onClick={onClick}
        >
            {Icon && <Icon size={18} />}
            <span className="filter-chip-label">{label}</span>
            {badge && <span className="filter-badge"></span>}
        </button>
    );
};

export default FilterChip;

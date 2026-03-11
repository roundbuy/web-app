import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import './SortDropdown.css';

const SortDropdown = ({ selectedSort, onSortChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const sortOptions = [
        { label: 'Most Viewed', sort: 'views', order: 'DESC' },
        { label: 'Price: Low to High', sort: 'price', order: 'ASC' },
        { label: 'Price: High to Low', sort: 'price', order: 'DESC' },
        { label: 'Distance: Nearest', sort: 'distance', order: 'ASC' },
        { label: 'Date: Newest', sort: 'created_at', order: 'DESC' },
        { label: 'Date: Oldest', sort: 'created_at', order: 'ASC' },
    ];

    const currentOption = sortOptions.find(
        opt => opt.sort === selectedSort.sort && opt.order === selectedSort.order
    ) || sortOptions[0];

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="sort-dropdown" ref={dropdownRef}>
            <button
                className="sort-trigger"
                onClick={() => setIsOpen(!isOpen)}
            >
                <span>{currentOption.label}</span>
                <ChevronDown size={16} className={isOpen ? 'rotate' : ''} />
            </button>

            {isOpen && (
                <div className="sort-menu">
                    {sortOptions.map((option, index) => (
                        <button
                            key={index}
                            className={`sort-option ${option.label === currentOption.label ? 'active' : ''}`}
                            onClick={() => {
                                onSortChange({ sort: option.sort, order: option.order });
                                setIsOpen(false);
                            }}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SortDropdown;

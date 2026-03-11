import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './CategoryFilterBar.css';

const categories = [
    'Men',
    'Women',
    'Kids',
    'Designer',
    'Home',
    'Electronics',
    'Entertainment',
    'Hobbies & Collectables',
    'Sports',
    'About',
    'Our platform'
];

const CategoryFilterBar = ({ categories = [], activeCategory, onCategoryChange }) => {
    return (
        <div className="category-filter-bar">
            <div className="container">
                <div className="category-tabs">
                    <button
                        className={`category-tab ${!activeCategory ? 'active' : ''}`}
                        onClick={() => onCategoryChange(null)}
                    >
                        All
                    </button>
                    {categories.map((category) => (
                        <button
                            key={category.id}
                            className={`category-tab ${activeCategory === category.id ? 'active' : ''}`}
                            onClick={() => onCategoryChange(category.id)}
                        >
                            {category.name}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default CategoryFilterBar;

import React from 'react';
import './DistanceSlider.css';

const DistanceSlider = ({ value, onChange, min = 0, max = 50 }) => {
    const handleChange = (e) => {
        onChange(parseFloat(e.target.value));
    };

    return (
        <div className="distance-slider-container">
            <div className="slider-header">
                <span className="slider-label">Search Radius</span>
                <span className="slider-value">{value} km</span>
            </div>
            <input
                type="range"
                min={min}
                max={max}
                step="0.5"
                value={value}
                onChange={handleChange}
                className="distance-slider"
            />
            <div className="slider-markers">
                <span>{min} km</span>
                <span>{max} km</span>
            </div>
        </div>
    );
};

export default DistanceSlider;

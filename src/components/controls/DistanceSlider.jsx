import React, { useState, useRef, useEffect } from 'react';
import './DistanceSlider.css';

const DistanceSlider = ({ value = 10, onChange, min = 0.1, max = 100, unit = 'km' }) => {
    const [isDragging, setIsDragging] = useState(false);
    const sliderRef = useRef(null);

    const handleMouseDown = (e) => {
        setIsDragging(true);
        updateValue(e);
    };

    const handleMouseMove = (e) => {
        if (isDragging) {
            updateValue(e);
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const updateValue = (e) => {
        if (!sliderRef.current) return;

        const rect = sliderRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
        const percentage = x / rect.width;

        // Logarithmic scale for better UX (more precision at lower values)
        const logMin = Math.log(min);
        const logMax = Math.log(max);
        const logValue = logMin + percentage * (logMax - logMin);
        const newValue = Math.exp(logValue);

        // Round to 1 decimal place
        const roundedValue = Math.round(newValue * 10) / 10;

        if (onChange) {
            onChange(Math.max(min, Math.min(max, roundedValue)));
        }
    };

    useEffect(() => {
        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
            };
        }
    }, [isDragging]);

    // Calculate percentage for display (logarithmic)
    const logMin = Math.log(min);
    const logMax = Math.log(max);
    const logValue = Math.log(value);
    const percentage = ((logValue - logMin) / (logMax - logMin)) * 100;

    // Format display value
    const displayValue = unit === 'miles'
        ? `${(value * 0.621371).toFixed(1)} mi`
        : `${value.toFixed(1)} km`;

    return (
        <div className="distance-slider-container">
            <div className="distance-slider-header">
                <span className="distance-label">Search Radius</span>
                <span className="distance-value">{displayValue}</span>
            </div>
            <div
                ref={sliderRef}
                className="distance-slider-track"
                onMouseDown={handleMouseDown}
            >
                <div
                    className="distance-slider-fill"
                    style={{ width: `${percentage}%` }}
                />
                <div
                    className="distance-slider-thumb"
                    style={{ left: `${percentage}%` }}
                />
            </div>
            <div className="distance-slider-labels">
                <span>{min} {unit}</span>
                <span>{max} {unit}</span>
            </div>
        </div>
    );
};

export default DistanceSlider;

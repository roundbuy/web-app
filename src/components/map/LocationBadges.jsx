import React from 'react';
import './LocationBadges.css';

const LocationBadges = ({ selectedLocation, onLocationChange, userLocations }) => {
    return (
        <div className="location-badges">
            {[1, 2, 3].map((num) => (
                <button
                    key={num}
                    className={`location-badge ${selectedLocation === num ? 'selected' : ''} ${!userLocations[num - 1] ? 'disabled' : ''}`}
                    onClick={() => userLocations[num - 1] && onLocationChange(num)}
                    disabled={!userLocations[num - 1]}
                >
                    {num}
                </button>
            ))}
        </div>
    );
};

export default LocationBadges;

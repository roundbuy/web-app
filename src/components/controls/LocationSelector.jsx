import React from 'react';
import './LocationSelector.css';

const LocationSelector = ({ selectedLocation, onLocationChange, userLocations }) => {
    // Show location selector only if there are user locations
    if (!userLocations || userLocations.length === 0) {
        return null;
    }

    return (
        <div className="location-selector">
            {[1, 2, 3].map((locationNum) => {
                // Only show button if location exists
                if (locationNum > userLocations.length) return null;

                const isSelected = selectedLocation === locationNum;

                return (
                    <button
                        key={locationNum}
                        className={`location-badge ${isSelected ? 'selected' : ''}`}
                        onClick={() => onLocationChange(locationNum)}
                        aria-label={`Location ${locationNum}`}
                    >
                        {locationNum}
                    </button>
                );
            })}
        </div>
    );
};

export default LocationSelector;

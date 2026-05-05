import React from 'react';
import './ViewToggle.css';

const ViewToggle = ({ viewMode, onToggle }) => {
    return (
        <div id="tour-view-toggle" className="view-toggle-container">
            <div className="view-toggle-pill">
                <button
                    className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                    onClick={() => onToggle('list')}
                >
                    Product
                </button>
                <button
                    className={`view-toggle-btn ${viewMode === 'both' ? 'active' : ''}`}
                    onClick={() => onToggle('both')}
                >
                    Both
                </button>
                <button
                    className={`view-toggle-btn ${viewMode === 'map' ? 'active' : ''}`}
                    onClick={() => onToggle('map')}
                >
                    Map
                </button>
            </div>
        </div>
    );
};

export default ViewToggle;

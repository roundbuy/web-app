import React from 'react';
import './ViewToggle.css';

const ViewToggle = ({ viewMode, onToggle }) => {
    return (
        <div className="view-toggle-container">
            <div className="view-toggle-pill">
                <button
                    className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                    onClick={() => onToggle('list')}
                >
                    Product view
                </button>
                <button
                    className={`view-toggle-btn ${viewMode === 'map' ? 'active' : ''}`}
                    onClick={() => onToggle('map')}
                >
                    Map view
                </button>
            </div>
        </div>
    );
};

export default ViewToggle;

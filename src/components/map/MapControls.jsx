import React from 'react';
import { Circle } from '@react-google-maps/api';
import './MapControls.css';

const MapControls = ({
    onZoomIn,
    onZoomOut,
    onCenterUser,
    onToggleView,
    viewMode = 'map',
    showUserLocation = false
}) => {
    return (
        <div className="map-controls">
            {/* View Toggle */}
            <div className="control-group view-toggle">
                <button
                    className={`control-btn ${viewMode === 'map' ? 'active' : ''}`}
                    onClick={() => onToggleView('map')}
                    title="Map View"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4z" />
                        <line x1="8" y1="2" x2="8" y2="18" />
                        <line x1="16" y1="6" x2="16" y2="22" />
                    </svg>
                </button>
                <button
                    className={`control-btn ${viewMode === 'list' ? 'active' : ''}`}
                    onClick={() => onToggleView('list')}
                    title="List View"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="8" y1="6" x2="21" y2="6" />
                        <line x1="8" y1="12" x2="21" y2="12" />
                        <line x1="8" y1="18" x2="21" y2="18" />
                        <line x1="3" y1="6" x2="3.01" y2="6" />
                        <line x1="3" y1="12" x2="3.01" y2="12" />
                        <line x1="3" y1="18" x2="3.01" y2="18" />
                    </svg>
                </button>
            </div>

            {/* Zoom Controls */}
            {viewMode === 'map' && (
                <div className="control-group zoom-controls">
                    <button
                        className="control-btn"
                        onClick={onZoomIn}
                        title="Zoom In"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                    </button>
                    <button
                        className="control-btn"
                        onClick={onZoomOut}
                        title="Zoom Out"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                    </button>
                </div>
            )}

            {/* Center on User Location */}
            {viewMode === 'map' && showUserLocation && (
                <div className="control-group">
                    <button
                        className="control-btn"
                        onClick={onCenterUser}
                        title="Center on My Location"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <circle cx="12" cy="12" r="3" />
                        </svg>
                    </button>
                </div>
            )}
        </div>
    );
};

export default MapControls;

import React from 'react';
import { Plus, Minus } from 'lucide-react';
import './ZoomControls.css';

const ZoomControls = ({ onZoomIn, onZoomOut }) => {
    return (
        <div className="zoom-controls">
            <button className="zoom-button" onClick={onZoomIn}>
                <Plus size={20} />
            </button>
            <button className="zoom-button" onClick={onZoomOut}>
                <Minus size={20} />
            </button>
        </div>
    );
};

export default ZoomControls;

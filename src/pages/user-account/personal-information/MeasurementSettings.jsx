import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import userService from '../../../services/userService';
import { ChevronLeft, Info, Check } from 'lucide-react';
import './MeasurementSettings.css';

const MeasurementSettings = () => {
    const { user, updateUserInfo } = useAuth();
    const navigate = useNavigate();
    const [unit, setUnit] = useState(user?.measurement_unit || 'metric');
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const handleUpdate = async (newUnit) => {
        setUnit(newUnit);
        setSaving(true);
        setMessage('');
        try {
            const res = await userService.updateProfile({ measurement_unit: newUnit });
            if (res.success) {
                updateUserInfo(res.data.user);
                setMessage('Measurement settings updated successfully.');
            }
        } catch (err) {
            console.error('Failed to update measurement unit', err);
            setMessage('Failed to update settings. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="measurement-settings-root">
            <header className="ms-header">
                <button className="back-btn" onClick={() => navigate('/account')}>
                    <ChevronLeft size={24} />
                    <h1>Measurement Units</h1>
                </button>
            </header>

            <div className="ms-content">
                <p className="ms-description">
                    Choose your preferred measurement system for distances and weights across the platform.
                </p>

                <div className="ms-options">
                    <button 
                        className={`ms-option ${unit === 'metric' ? 'active' : ''}`}
                        onClick={() => handleUpdate('metric')}
                        disabled={saving}
                    >
                        <div className="ms-option-info">
                            <span className="ms-name">Metric System</span>
                            <span className="ms-details">Kilometers (km), Kilograms (kg)</span>
                        </div>
                        {unit === 'metric' && <Check size={20} className="check-icon" />}
                    </button>

                    <button 
                        className={`ms-option ${unit === 'imperial' ? 'active' : ''}`}
                        onClick={() => handleUpdate('imperial')}
                        disabled={saving}
                    >
                        <div className="ms-option-info">
                            <span className="ms-name">Imperial System</span>
                            <span className="ms-details">Miles (mi), Pounds (lb)</span>
                        </div>
                        {unit === 'imperial' && <Check size={20} className="check-icon" />}
                    </button>
                </div>

                {message && <p className={`ms-message ${message.includes('Failed') ? 'error' : 'success'}`}>{message}</p>}

                <div className="ms-info-box">
                    <Info size={20} />
                    <p>Changing your measurement system will affect how neighbors' distances are displayed in your search feed.</p>
                </div>
            </div>
        </div>
    );
};

export default MeasurementSettings;

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { ChevronLeft, Check, MapPin, AlertCircle, Info } from 'lucide-react';
import advertisementService from '../../../services/advertisementService';
import './EditAdLocations.css';

const EditAdLocations = () => {
    const { id } = useParams();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const routerLocation = useLocation();
    
    // adData might be passed via state to avoid extra fetch
    const adData = routerLocation.state?.adData;

    const [userLocations, setUserLocations] = useState([]);
    const [selectedLocationIds, setSelectedLocationIds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const init = async () => {
            try {
                setLoading(true);
                // Fetch user's available locations
                const response = await advertisementService.getUserLocations();
                if (response.success) {
                    setUserLocations(response.data.locations || []);
                }

                // If we don't have adData, fetch it
                if (!adData) {
                    const adResponse = await advertisementService.getMyAdvertisement(id);
                    if (adResponse.success) {
                        setSelectedLocationIds(adResponse.data.advertisement.locations?.map(l => l.id) || []);
                    }
                } else {
                    setSelectedLocationIds(adData.locations?.map(l => l.id) || []);
                }
            } catch (err) {
                console.error('Error initializing locations:', err);
                setError(t('Failed to load locations'));
            } finally {
                setLoading(false);
            }
        };

        init();
    }, [id, adData, t]);

    const toggleLocation = (locId) => {
        setSelectedLocationIds(prev => {
            if (prev.includes(locId)) {
                return prev.filter(id => id !== locId);
            } else {
                return [...prev, locId];
            }
        });
    };

    const handleSave = async () => {
        if (selectedLocationIds.length === 0) {
            alert(t('Please select at least one location'));
            return;
        }

        try {
            setSaving(true);
            const response = await advertisementService.updateAdvertisement(id, {
                location_ids: selectedLocationIds
            });
            if (response.success) {
                navigate(`/settings/my-ads/${id}`);
            } else {
                alert(response.message || t('Update failed'));
            }
        } catch (err) {
            console.error('Error saving locations:', err);
            alert(t('An error occurred during save'));
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="eal-loading"><div className="ma-spinner"></div></div>;

    return (
        <div className="edit-ad-locations-container">
            <div className="eal-header">
                <button className="eal-back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                    <span>{t('Edit Locations')}</span>
                </button>
            </div>

            <div className="eal-content">
                <div className="eal-info-box">
                    <Info size={20} />
                    <p>{t('Select the locations where this advertisement should be visible.')}</p>
                </div>

                {error && <div className="eal-error-box"><AlertCircle size={20} /> {error}</div>}

                <div className="eal-locations-list">
                    {userLocations.length === 0 ? (
                        <div className="eal-empty-state">
                            <MapPin size={48} color="#d1d5db" />
                            <p>{t('No saved locations found')}</p>
                            <button className="eal-btn-add" onClick={() => navigate('/settings/locations')}>
                                {t('Add Location')}
                            </button>
                        </div>
                    ) : (
                        userLocations.map(loc => {
                            const isSelected = selectedLocationIds.includes(loc.id);
                            return (
                                <div 
                                    key={loc.id} 
                                    className={`eal-location-card ${isSelected ? 'selected' : ''}`}
                                    onClick={() => toggleLocation(loc.id)}
                                >
                                    <div className="eal-loc-info">
                                        <div className="eal-loc-header">
                                            <h4 className="eal-loc-name">{loc.name}</h4>
                                            {loc.is_default && <span className="eal-default-badge">{t('Default')}</span>}
                                        </div>
                                        <p className="eal-loc-address">
                                            {[loc.street, loc.city, loc.country].filter(Boolean).join(', ')}
                                        </p>
                                    </div>
                                    <div className={`eal-checkbox ${isSelected ? 'checked' : ''}`}>
                                        {isSelected && <Check size={16} color="#fff" />}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                <div className="eal-footer">
                    <button 
                        className="eal-btn-save" 
                        disabled={saving || selectedLocationIds.length === 0}
                        onClick={handleSave}
                    >
                        {saving ? t('Saving...') : `${t('Save Locations')} (${selectedLocationIds.length})`}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditAdLocations;

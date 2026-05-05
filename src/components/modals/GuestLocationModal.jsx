import React, { useState, useEffect, useRef } from 'react';
import { MapPin, X, Search } from 'lucide-react';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';
import { getCurrentLocation } from '../../services/locationService';
import './GuestLocationModal.css';

const libraries = ['places'];

const GuestLocationModal = ({ isOpen, onClose, onLocationSet }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const autocompleteRef = useRef(null);

    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
        libraries
    });

    useEffect(() => {
        if (!isOpen) {
            setError('');
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleUseCurrentLocation = async () => {
        setLoading(true);
        setError('');
        try {
            const loc = await getCurrentLocation();
            onLocationSet({ lat: loc.latitude, lng: loc.longitude, name: 'Current Location' });
            onClose();
        } catch (err) {
            setError('Could not access current location. Please check browser permissions.');
        } finally {
            setLoading(false);
        }
    };

    const onLoad = (autocomplete) => {
        autocompleteRef.current = autocomplete;
    };

    const onPlaceChanged = () => {
        if (autocompleteRef.current !== null) {
            const place = autocompleteRef.current.getPlace();
            if (place.geometry && place.geometry.location) {
                const lat = place.geometry.location.lat();
                const lng = place.geometry.location.lng();
                onLocationSet({ lat, lng, name: place.formatted_address || place.name });
                onClose();
            } else {
                setError('Please select a valid location from the dropdown.');
            }
        } else {
            console.log('Autocomplete is not loaded yet!');
        }
    };

    return (
        <div className="guest-loc-overlay">
            <div id="tour-location-modal-content" className="guest-loc-modal">
                <button className="guest-loc-close" onClick={onClose}>
                    <X size={24} />
                </button>
                
                <div className="guest-loc-header">
                    <div className="guest-loc-icon-wrapper">
                        <MapPin size={32} color="white" />
                    </div>
                    <h2>Set Your Location</h2>
                    <p>Discover products around you by enabling location access for the best experience.</p>
                </div>

                <div className="guest-loc-content">
                    {isLoaded && (
                        <div className="guest-loc-autocomplete-wrapper">
                            <Autocomplete
                                onLoad={onLoad}
                                onPlaceChanged={onPlaceChanged}
                            >
                                <div className="guest-loc-input-container">
                                    <Search size={18} className="guest-loc-input-icon" />
                                    <input
                                        type="text"
                                        placeholder="Enter your address or city"
                                        className="guest-loc-input"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                            }
                                        }}
                                    />
                                </div>
                            </Autocomplete>
                        </div>
                    )}
                    
                    <div className="guest-loc-divider">
                        <span>OR</span>
                    </div>

                    <button 
                        className="guest-loc-btn-primary" 
                        onClick={handleUseCurrentLocation}
                        disabled={loading}
                    >
                        {loading ? 'Locating...' : 'Use Current Location'}
                    </button>
                    
                    {error && <p className="guest-loc-error">{error}</p>}
                    
                    <button 
                        className="guest-loc-btn-secondary" 
                        onClick={onClose}
                    >
                        Skip for now
                    </button>
                </div>
            </div>
        </div>
    );
};

export default GuestLocationModal;

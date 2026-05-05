import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { ChevronLeft, Search, Loader2, AlertCircle, Info, MapPin } from 'lucide-react';
import { GoogleMap, useJsApiLoader, Autocomplete, Marker } from '@react-google-maps/api';
import locationService from '../../../services/locationService';
import './AddLocation.css';

const libraries = ['places'];

const AddLocation = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const routerLocation = useLocation();
    
    // Get state passed from Locations.jsx
    const { slotIndex, slotTitle, existingLocation } = routerLocation.state || {};

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [mapType, setMapType] = useState('roadmap');
    const [selectedAddress, setSelectedAddress] = useState('');
    const [markerPos, setMarkerPos] = useState(null);
    const [mapInstance, setMapInstance] = useState(null);
    const [geocoder, setGeocoder] = useState(null);
    
    const autocompleteRef = useRef(null);

    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
        libraries
    });

    // Initialize position and geocoder
    useEffect(() => {
        if (isLoaded) {
            setGeocoder(new window.google.maps.Geocoder());
            
            if (existingLocation && existingLocation.latitude) {
                const pos = { 
                    lat: parseFloat(existingLocation.latitude), 
                    lng: parseFloat(existingLocation.longitude) 
                };
                setMarkerPos(pos);
                setSelectedAddress(existingLocation.address || `${existingLocation.city}, ${existingLocation.country}`);
            } else {
                // Default to London or current location if possible
                setMarkerPos({ lat: 51.505, lng: -0.09 });
            }
        }
    }, [isLoaded, existingLocation]);

    const reverseGeocode = useCallback((pos) => {
        if (!geocoder) return;

        geocoder.geocode({ location: pos }, (results, status) => {
            if (status === 'OK' && results[0]) {
                setSelectedAddress(results[0].formatted_address);
            }
        });
    }, [geocoder]);

    const onPlaceChanged = () => {
        if (autocompleteRef.current !== null) {
            const place = autocompleteRef.current.getPlace();
            if (place.geometry && place.geometry.location) {
                const pos = {
                    lat: place.geometry.location.lat(),
                    lng: place.geometry.location.lng()
                };
                setMarkerPos(pos);
                setSelectedAddress(place.formatted_address || place.name);
                if (mapInstance) {
                    mapInstance.panTo(pos);
                    mapInstance.setZoom(15);
                }
            }
        }
    };

    const handleMapClick = (e) => {
        const pos = { lat: e.latLng.lat(), lng: e.latLng.lng() };
        setMarkerPos(pos);
        reverseGeocode(pos);
    };

    const handleMarkerDragEnd = (e) => {
        const pos = { lat: e.latLng.lat(), lng: e.latLng.lng() };
        setMarkerPos(pos);
        reverseGeocode(pos);
    };

    const handleSave = async () => {
        if (!markerPos) return;
        
        try {
            setLoading(true);
            setError('');
            
            // Extract components from address if possible
            // In a real app we'd use the geocoder result components
            // For now we'll send the formatted address and split for city/country
            const addrParts = selectedAddress.split(',');
            const city = addrParts[addrParts.length - 3]?.trim() || addrParts[0]?.trim();
            const country = addrParts[addrParts.length - 1]?.trim();

            const locationData = {
                name: slotTitle || 'Location',
                address: selectedAddress,
                latitude: markerPos.lat,
                longitude: markerPos.lng,
                city: city || 'Unknown',
                country: country || 'Unknown',
                is_default: slotIndex === 0
            };

            let response;
            if (existingLocation) {
                response = await locationService.updateLocation(existingLocation.id, locationData);
            } else {
                response = await locationService.createLocation(locationData);
            }

            if (response.success) {
                navigate('/settings/locations');
            } else {
                setError(response.message || t('Failed to save location'));
            }
        } catch (err) {
            console.error('Error saving location:', err);
            setError(t('An error occurred while saving.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-location-container">
            <header className="al-header">
                <button className="al-back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                </button>
                <h3>{existingLocation ? `${t('Edit')} ${slotTitle}` : `${t('Set')} ${slotTitle}`}</h3>
            </header>

            <div className="al-content">
                <div className="al-title-section">
                    <h4>{t('Your default location:')}</h4>
                    <p>{slotTitle}</p>
                </div>

                <div className="al-search-box">
                    {isLoaded && (
                        <Autocomplete 
                            onLoad={(autocomplete) => (autocompleteRef.current = autocomplete)} 
                            onPlaceChanged={onPlaceChanged}
                        >
                            <div className="al-input-wrapper">
                                <Search size={20} className="al-search-icon" />
                                <input 
                                    type="text" 
                                    placeholder={t('Search address or city...')} 
                                    className="al-input"
                                    defaultValue={selectedAddress}
                                />
                            </div>
                        </Autocomplete>
                    )}
                </div>

                <div className="al-map-wrapper">
                    {isLoaded ? (
                        <>
                            <div className="al-map-controls">
                                <button className={`al-map-type-btn ${mapType === 'roadmap' ? 'active' : ''}`} onClick={() => setMapType('roadmap')}>{t('Map')}</button>
                                <button className={`al-map-type-btn ${mapType === 'satellite' ? 'active' : ''}`} onClick={() => setMapType('satellite')}>{t('Satellite')}</button>
                            </div>
                            <GoogleMap
                                mapContainerStyle={{ width: '100%', height: '100%' }}
                                center={markerPos}
                                zoom={12}
                                onClick={handleMapClick}
                                onLoad={(map) => setMapInstance(map)}
                                mapTypeId={mapType}
                                options={{
                                    disableDefaultUI: false,
                                    mapTypeControl: false,
                                    streetViewControl: false
                                }}
                            >
                                {markerPos && (
                                    <Marker 
                                        position={markerPos} 
                                        draggable={true} 
                                        onDragEnd={handleMarkerDragEnd}
                                        icon={{
                                            url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png'
                                        }}
                                    />
                                )}
                            </GoogleMap>
                        </>
                    ) : (
                        <div className="al-loading-maps">
                            <Loader2 size={24} className="spin" />
                            <span>{t('Loading Google Maps...')}</span>
                        </div>
                    )}
                </div>

                <div className="al-address-display">
                    <MapPin size={20} color="#3b82f6" />
                    <span className="al-address-text">{selectedAddress || t('Click map to select location')}</span>
                </div>

                <div className="al-safety-info">
                    {t('Read our')} 
                    <span className="al-safety-link">{t('Safety Guidelines')}</span> 
                    {t('&')} 
                    <span className="al-safety-link">{t('Disclaimer')}</span>
                    <Info size={14} color="#666" />
                </div>

                {error && (
                    <div className="al-error-box">
                        <AlertCircle size={18} />
                        <span>{error}</span>
                    </div>
                )}

                <button 
                    className="al-btn-save" 
                    disabled={!markerPos || loading}
                    onClick={handleSave}
                >
                    {loading ? t('Saving...') : `${t('Set')} ${slotTitle}`}
                </button>
            </div>
        </div>
    );
};

export default AddLocation;

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { useAuth } from '../../../context/AuthContext';
import { ChevronLeft, Info, Plus, Star, MapPin, Loader2 } from 'lucide-react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import locationService from '../../../services/locationService';
import './Locations.css';

const libraries = ['places'];

const Locations = () => {
    const { t } = useTranslation();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
        libraries
    });

    const membershipPlan = useMemo(() => {
        const slug = (user?.subscription_plan_slug || '').toLowerCase();
        if (slug.includes('gold') || slug.includes('platinum')) return 'gold';
        if (slug.includes('orange') || slug.includes('business')) return 'orange';
        return 'green';
    }, [user]);

    const maxSlots = useMemo(() => {
        if (membershipPlan === 'gold') return 5;
        if (membershipPlan === 'orange') return 3;
        return 1;
    }, [membershipPlan]);

    const fetchLocations = useCallback(async () => {
        try {
            setLoading(true);
            const response = await locationService.getUserLocations();
            if (response.success) {
                setLocations(response.data.locations || []);
            } else {
                setError(response.message || t('Failed to load locations'));
            }
        } catch (err) {
            console.error('Error fetching locations:', err);
            setError(t('An error occurred'));
        } finally {
            setLoading(false);
        }
    }, [t]);

    useEffect(() => {
        fetchLocations();
    }, [fetchLocations]);

    const getSlotData = (index) => locations[index] || null;

    const renderSlot = (index, title, description) => {
        const isLocked = index >= maxSlots;
        const loc = getSlotData(index);
        const hasLocation = !!loc;

        return (
            <div key={index} className={`loc-slot-card ${isLocked ? 'locked' : ''}`}>
                <h4 className="loc-slot-title">{title}</h4>
                <p className="loc-slot-desc">{description}</p>
                <a href="#" className="loc-learn-more" onClick={(e) => e.preventDefault()}>
                    {t('For more information click here')} <Info size={14} />
                </a>
                
                {hasLocation && (
                    <div className="loc-slot-active-info" style={{marginTop: '12px', fontSize: '14px'}}>
                        <MapPin size={14} style={{marginRight: '6px'}} />
                        <span>{loc.city}, {loc.country}</span>
                    </div>
                )}

                <button 
                    className={`loc-btn-set ${hasLocation ? 'active' : ''}`}
                    disabled={isLocked}
                    onClick={() => navigate('/settings/locations/add', { 
                        state: { 
                            slotIndex: index, 
                            slotTitle: title,
                            existingLocation: loc
                        } 
                    })}
                >
                    {hasLocation ? t('Edit Location') : `${t('Set')} ${title}`}
                </button>
            </div>
        );
    };

    // Map Center for the preview
    const mapCenter = useMemo(() => {
        if (locations.length > 0 && locations[0].latitude) {
            return { lat: parseFloat(locations[0].latitude), lng: parseFloat(locations[0].longitude) };
        }
        return { lat: 51.505, lng: -0.09 }; // Default: London
    }, [locations]);

    if (loading) return <div className="ma-loading-state"><div className="ma-spinner"></div></div>;

    return (
        <div className="locations-container">
            <header className="loc-header">
                <button className="loc-back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                </button>
                <h3 className="loc-title">{t('Set Your Location')}</h3>
            </header>

            <div className="loc-top-section">
                <div className="loc-info-col">
                    <div className="loc-info-highlight">
                        <p className="loc-subtitle">{t('Your Default Location is your:')}</p>
                        <ul className="loc-list">
                            <li>1. {t('Centre-point')}</li>
                            <li>2. {t('Product Location 1')}</li>
                        </ul>
                        <a href="#" className="loc-learn-more" onClick={(e) => e.preventDefault()}>
                            {t('For more information click here')} <Info size={14} />
                        </a>
                    </div>

                    <div className="loc-primary-btn-container">
                        <button 
                            className="loc-btn-primary"
                            onClick={() => navigate('/settings/locations/add', { 
                                state: { 
                                    slotIndex: 0, 
                                    slotTitle: t('Centre-point & Product Location 1'),
                                    existingLocation: getSlotData(0)
                                } 
                            })}
                        >
                            {t('Set Centre-point & Product Location 1')}
                        </button>
                    </div>
                </div>

                <div className="loc-map-col">
                    {isLoaded ? (
                        <GoogleMap
                            mapContainerStyle={{ width: '100%', height: '100%' }}
                            center={mapCenter}
                            zoom={10}
                            options={{
                                disableDefaultUI: true,
                                zoomControl: false,
                                streetViewControl: false,
                                mapTypeControl: false,
                                fullscreenControl: false
                            }}
                        >
                            {locations.map((loc, idx) => (
                                loc.latitude && (
                                    <Marker 
                                        key={idx} 
                                        position={{ lat: parseFloat(loc.latitude), lng: parseFloat(loc.longitude) }} 
                                    />
                                )
                            ))}
                        </GoogleMap>
                    ) : (
                        <div className="loc-map-placeholder">
                            <Loader2 className="spin" />
                        </div>
                    )}
                </div>
            </div>

            <div className="loc-grid">
                {renderSlot(1, t('Product Location 2'), t('Your secondary spot to advertise the products you want to Sell e.g. second home.'))}
                {renderSlot(3, t('Product Location 4'), t('Your fourthy spot to advertise the products you want to Sell e.g. an area or district you move frequently.'))}
                {renderSlot(2, t('Product Location 3'), t('Your third spot to advertise the products you want to Sell e.g second neer to work.'))}
                {renderSlot(4, t('Product Location 5'), t('Your fifth spot to advertise the products you want to Sell e.g. a junction point of a traffic connection or near to shopping centre.'))}
            </div>

            {membershipPlan !== 'gold' && (
                <div className="loc-upgrade-section">
                    <p className="loc-upgrade-title">{t('Note:')}</p>
                    <p className="loc-upgrade-text">
                        {membershipPlan === 'green' 
                            ? t('With the Green membership you have 1 location (Centre-point). Upgrade to Orange for 3 locations or Gold for 5.')
                            : t('With the Orange membership you have 3 locations. Upgrade to Gold for 5 locations.')
                        }
                    </p>
                    <span className="loc-upgrade-link" onClick={() => navigate('/settings/memberships')}>{t('Upgrade membership for more locations!')}</span>
                    <button className="loc-btn-upgrade-outline" onClick={() => navigate('/settings/memberships')}>{t('Upgrade Membership')}</button>
                </div>
            )}
        </div>
    );
};

export default Locations;

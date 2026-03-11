import React, { useCallback, useState, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, Marker, Circle, InfoWindow } from '@react-google-maps/api';
import './MapView.css';

const containerStyle = {
    width: '100%',
    height: '100%',
};

const defaultCenter = {
    lat: 26.77777, // Default location (Lucknow, India - matching mobile app)
    lng: 81.0817
};

const ACTIVITY_COLORS = {
    1: { color: '#001C64', label: 'B' },    // Dark Blue (Buy)
    2: { color: '#69A7EF', label: 'S' },    // Light Blue (Sell)
    3: { color: '#B2B2B2', label: 'R' },    // Light Grey (Rent)
    4: { color: '#505050', label: 'SER' },  // Dark Grey (Service)
    5: { color: '#FFDE59', label: 'GI' },   // Gold (Give)
    6: { color: '#3FAF46', label: 'GR' }    // Green (Group)
};

const mapOptions = {
    disableDefaultUI: true, // We'll use custom controls
    zoomControl: false,
    streetViewControl: false,
    mapTypeControl: false,
    fullscreenControl: false,
    clickableIcons: false,
};

const MapView = ({
    items = [],
    userLocation = null,
    userLocations = [], // Array of saved user locations
    selectedLocation = 1, // Which location (1, 2, or 3) is selected
    radius = 10, // in km
    onMarkerClick,
    onMapClick,
    onLocationChange, // New prop
    mapRef,
    center = defaultCenter,
    zoom = 12
}) => {
    const { isLoaded, loadError } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
    });

    const [map, setMap] = useState(null);
    const [selectedMarker, setSelectedMarker] = useState(null);

    const onLoad = useCallback(function callback(mapInstance) {
        setMap(mapInstance);
        if (mapRef) {
            mapRef.current = mapInstance;
        }
    }, [mapRef]);

    const onUnmount = useCallback(function callback() {
        setMap(null);
        if (mapRef) {
            mapRef.current = null;
        }
    }, [mapRef]);

    const handleMapClick = useCallback((e) => {
        setSelectedMarker(null); // Close info window
        if (onMapClick) {
            onMapClick(e);
        }
    }, [onMapClick]);

    const handleMarkerClick = useCallback((item) => {
        setSelectedMarker(item);
        if (onMarkerClick) {
            onMarkerClick(item);
        }
    }, [onMarkerClick]);

    // Update map center when center prop changes
    useEffect(() => {
        if (map && center && typeof center.lat === 'number' && typeof center.lng === 'number') {
            map.panTo(center);
        }
    }, [map, center]);

    if (loadError) {
        return (
            <div style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '40px',
                textAlign: 'center'
            }}>
                <h2 style={{ color: '#1a1a1a', marginBottom: '16px' }}>Google Maps Configuration Required</h2>
                <p style={{ color: '#6a6a6a', marginBottom: '24px', maxWidth: '600px' }}>
                    The Google Maps API key is missing or invalid. Please configure your API key to view the map.
                </p>
                <div style={{
                    backgroundColor: '#f5f5f5',
                    padding: '20px',
                    borderRadius: '8px',
                    textAlign: 'left',
                    maxWidth: '600px'
                }}>
                    <h3 style={{ fontSize: '16px', marginBottom: '12px' }}>Setup Instructions:</h3>
                    <ol style={{ paddingLeft: '20px', lineHeight: '1.8' }}>
                        <li>Get a Google Maps API key from: <a href="https://console.cloud.google.com/google/maps-apis" target="_blank" rel="noopener noreferrer" style={{ color: '#001C64' }}>Google Cloud Console</a></li>
                        <li>Open <code style={{ backgroundColor: '#e0e0e0', padding: '2px 6px', borderRadius: '4px' }}>/web-app/.env</code></li>
                        <li>Replace <code style={{ backgroundColor: '#e0e0e0', padding: '2px 6px', borderRadius: '4px' }}>PLACEHOLDER_KEY</code> with your actual API key</li>
                        <li>Restart the dev server</li>
                    </ol>
                </div>
            </div>
        );
    }

    if (!isLoaded) {
        return <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading Map...</div>;
    }

    // Calculate radius in meters for Circle component
    const radiusInMeters = radius * 1000;

    // Ensure center has valid numeric coordinates
    const validCenter = {
        lat: typeof center?.lat === 'number' ? center.lat : defaultCenter.lat,
        lng: typeof center?.lng === 'number' ? center.lng : defaultCenter.lng
    };

    return (
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            <GoogleMap
                mapContainerStyle={containerStyle}
                center={validCenter}
                zoom={zoom}
                onLoad={onLoad}
                onUnmount={onUnmount}
                options={mapOptions}
                onClick={handleMapClick}
            >
                {/* Custom Map Controls */}
                <div className="map-custom-controls">
                    {/* Location Buttons 1-5 */}
                    <div className="location-buttons">
                        {userLocations && userLocations.length > 0 ? (
                            userLocations.map((_, index) => {
                                const num = index + 1;
                                return (
                                    <button
                                        key={`loc-btn-${num}`}
                                        className={`loc-btn ${selectedLocation === num ? 'active' : ''}`}
                                        onClick={() => {
                                            const loc = userLocations[index];
                                            if (map) {
                                                map.panTo({ lat: parseFloat(loc.latitude), lng: parseFloat(loc.longitude) });
                                            }
                                            if (onLocationChange) {
                                                onLocationChange(num);
                                            }
                                        }}
                                    >
                                        {num}
                                    </button>
                                );
                            })
                        ) : (
                            <button
                                className={`loc-btn ${selectedLocation === 1 ? 'active' : ''}`}
                                onClick={() => {
                                    if (onLocationChange) onLocationChange(1);
                                }}
                            >
                                1
                            </button>
                        )}
                    </div>

                    {/* Zoom Buttons */}
                    <div className="zoom-buttons">
                        <button className="zoom-btn" onClick={() => map && map.setZoom(map.getZoom() + 1)}>+</button>
                        <button className="zoom-btn" onClick={() => map && map.setZoom(map.getZoom() - 1)}>-</button>
                    </div>
                </div>
                {/* Search radius circle - follows selected location */}
                {(() => {
                    let locToCenter = userLocation || defaultCenter;
                    if (userLocations && userLocations.length > 0) {
                        const index = selectedLocation - 1;
                        if (index >= 0 && index < userLocations.length) {
                            locToCenter = {
                                lat: parseFloat(userLocations[index].latitude),
                                lng: parseFloat(userLocations[index].longitude)
                            };
                        } else {
                            locToCenter = {
                                lat: parseFloat(userLocations[0].latitude),
                                lng: parseFloat(userLocations[0].longitude)
                            };
                        }
                    }

                    if (isNaN(locToCenter.lat) || isNaN(locToCenter.lng)) return null;

                    return (
                        <>
                            <Circle
                                center={locToCenter}
                                radius={radiusInMeters}
                                options={{
                                    fillColor: '#4a90e2', // rgba(74, 144, 226, 0.25)
                                    fillOpacity: 0.25,
                                    strokeColor: 'transparent',
                                    strokeOpacity: 0,
                                    strokeWeight: 0,
                                }}
                            />
                            {/* Center location marker - matching mobile's exact setup */}
                            <Marker
                                position={locToCenter}
                                icon={{
                                    path: window.google.maps.SymbolPath.CIRCLE,
                                    scale: 6,
                                    fillColor: '#001C64',
                                    fillOpacity: 1,
                                    strokeColor: '#ffffff',
                                    strokeWeight: 2,
                                }}
                                zIndex={999}
                            />
                        </>
                    );
                })()}

                {/* User's current location marker (if real GPS is used) */}
                {userLocation && typeof userLocation.lat === 'number' && typeof userLocation.lng === 'number' && (
                    <Marker
                        position={userLocation}
                        icon={{
                            path: window.google.maps.SymbolPath.CIRCLE,
                            scale: 8,
                            fillColor: '#4285F4',
                            fillOpacity: 1,
                            strokeColor: '#ffffff',
                            strokeWeight: 2,
                        }}
                        zIndex={1000}
                        title="Your Current Location"
                    />
                )}

                {/* Advertisement Markers (No Clustering) */}
                {Array.isArray(items) && items.map((item, index) => {
                    // Skip items without valid coordinates
                    if (!item.latitude || !item.longitude) return null;

                    const activityData = ACTIVITY_COLORS[item.activity_id] || ACTIVITY_COLORS[1];
                    const hasVisibilityBadge = item.badges && item.badges.some(badge => badge.type === 'visibility');
                    const markerColor = hasVisibilityBadge ? '#FF0000' : activityData.color;

                    const position = {
                        lat: parseFloat(item.latitude),
                        lng: parseFloat(item.longitude)
                    };

                    return (
                        <Marker
                            key={`${item.id}-${index}`}
                            position={position}
                            onClick={() => handleMarkerClick(item)}
                            zIndex={selectedMarker && selectedMarker.id === item.id ? 100 : 10}
                            icon={{
                                url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                                <svg width="28" height="28" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg">
                                    <circle cx="14" cy="14" r="12" fill="${markerColor}" stroke="white" stroke-width="2"/>
                                    <text x="14" y="19" font-size="12" fill="white" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900">${activityData.label}</text>
                                </svg>
                            `),
                                scaledSize: new window.google.maps.Size(28, 28),
                                anchor: new window.google.maps.Point(14, 14),
                            }}
                        />
                    );
                })}

                {/* Info Window for Selected Marker */}
                {selectedMarker && (
                    <InfoWindow
                        position={{
                            lat: parseFloat(selectedMarker.latitude),
                            lng: parseFloat(selectedMarker.longitude)
                        }}
                        onCloseClick={() => setSelectedMarker(null)}
                    >
                        <div style={{ maxWidth: '200px' }}>
                            {selectedMarker.images && selectedMarker.images[0] && (
                                <img
                                    src={selectedMarker.images[0]}
                                    alt={selectedMarker.title}
                                    style={{
                                        width: '100%',
                                        height: '120px',
                                        objectFit: 'cover',
                                        borderRadius: '4px',
                                        marginBottom: '8px'
                                    }}
                                />
                            )}
                            <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px 0' }}>
                                {selectedMarker.title}
                            </h3>
                            <p style={{ fontSize: '16px', fontWeight: '700', color: '#001C64', margin: '0 0 4px 0' }}>
                                €{selectedMarker.price}
                            </p>
                            {selectedMarker.distance && (
                                <p style={{ fontSize: '12px', color: '#6a6a6a', margin: '0' }}>
                                    {selectedMarker.distance.toFixed(1)} km away
                                </p>
                            )}
                        </div>
                    </InfoWindow>
                )}
            </GoogleMap>
        </div>
    );
};

export default React.memo(MapView);

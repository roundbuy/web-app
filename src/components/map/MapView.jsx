import React, { useCallback, useState, useEffect, useRef, useMemo } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import './MapView.css';

const containerStyle = { width: '100%', height: '100%' };

const defaultCenter = { lat: 26.77777, lng: 81.0817 };

// Mirrors the mobile ACTIVITY_COLORS constant
const ACTIVITY_COLORS = {
    1: { color: '#001C64', label: 'B' },
    2: { color: '#69A7EF', label: 'S' },
    3: { color: '#B2B2B2', label: 'R' },
    4: { color: '#505050', label: 'SER' },
    5: { color: '#FFDE59', label: 'GI' },
    6: { color: '#3FAF46', label: 'GR' }
};

const libraries = ['places'];

const mapOptions = {
    disableDefaultUI: true,
    zoomControl: false,
    streetViewControl: false,
    mapTypeControl: false,
    fullscreenControl: false,
    clickableIcons: false,
    styles: [
        { featureType: 'poi', stylers: [{ visibility: 'off' }] },
        { featureType: 'transit', stylers: [{ visibility: 'off' }] }
    ]
};

// Build SVG icon for a single ad marker
const buildMarkerIcon = (color, label, isSelected, isPulsed) => {
    const size = isSelected ? 38 : isPulsed ? 36 : 30;
    const r = size / 2 - 2;
    const svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
        <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="${color}" stroke="white" stroke-width="${isSelected || isPulsed ? 3 : 2}"/>
        ${isPulsed ? `<circle cx="${size/2}" cy="${size/2}" r="${r + 3}" fill="none" stroke="${color}" stroke-width="2" opacity="0.4"/>` : ''}
        <text x="${size/2}" y="${size/2 + 4}" font-size="${isSelected ? 11 : isPulsed ? 10 : 9}" fill="white" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900">${label}</text>
    </svg>`;
    return {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
        scaledSize: new window.google.maps.Size(size, size),
        anchor: new window.google.maps.Point(size / 2, size / 2),
    };
};

/**
 * Mirrors mobile SearchScreen.js marker processing:
 * 1. Flatten all section types → individual product objects
 * 2. Group by rounded lat/lng (4 decimal places ≈ 11m precision)
 * 3. For groups with > 1 item → apply circular offset (r ≈ 22m), same as mobile
 * 4. Support ad.locations[] when available
 */
const processMarkers = (advertisements) => {
    const flattenedAds = [];
    advertisements.forEach(item => {
        if ((item.type === 'promotions' || item.type === 'standard') && Array.isArray(item.products)) {
            flattenedAds.push(...item.products);
        } else if ((item.type === 'showcase' || item.type === 'homemarket') && Array.isArray(item.products)) {
            flattenedAds.push(...item.products);
        } else if (item.type === 'homemarket_group' && item.users) {
            item.users.forEach(u => { if (u.products) flattenedAds.push(...u.products); });
        } else if (!item.type || item.type === 'product') {
            flattenedAds.push(item);
        }
    });

    const adsByLocation = {};
    flattenedAds.forEach(ad => {
        const add = (lat, lng, locationId = null) => {
            if (!lat || !lng) return;
            const key = `${parseFloat(lat).toFixed(4)},${parseFloat(lng).toFixed(4)}`;
            if (!adsByLocation[key]) adsByLocation[key] = [];
            const dup = adsByLocation[key].some(e => e.id === ad.id && e.locationId === locationId);
            if (!dup) adsByLocation[key].push({ ...ad, latitude: lat, longitude: lng, locationId });
        };

        if (ad.locations && Array.isArray(ad.locations) && ad.locations.length > 0) {
            ad.locations.forEach(loc => add(loc.latitude, loc.longitude, loc.id));
        } else {
            add(ad.latitude, ad.longitude);
        }
    });

    // Circular offset for same-location markers — increased to 0.0006° (~66m) so
    // markers spread visibly at typical zoom levels (matches the reference image starburst)
    const OFFSET_RADIUS = 0.0006;
    const result = [];
    Object.values(adsByLocation).forEach(group => {
        if (group.length === 1) {
            result.push(group[0]);
        } else {
            group.forEach((ad, i) => {
                const angle = (i / group.length) * 2 * Math.PI;
                result.push({
                    ...ad,
                    latitude: parseFloat(ad.latitude) + OFFSET_RADIUS * Math.cos(angle),
                    longitude: parseFloat(ad.longitude) + OFFSET_RADIUS * Math.sin(angle),
                    isOffset: true,
                });
            });
        }
    });
    return result;
};

// ─── Component ─────────────────────────────────────────────────────────────────

const MapView = ({
    items = [],
    userLocation = null,
    userLocations = [],
    selectedLocation = 1,
    radius = 10,
    onMarkerClick,
    onMapClick,
    onLocationChange,
    onGuestLocationClick,
    mapRef,
    center = defaultCenter,
    zoom = 12,
    onProductPress,
    hoveredProductId = null,
    onMarkerHover,
    onMarkerHoverEnd,
}) => {
    const { isLoaded, loadError } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
        libraries
    });

    const [map, setMap] = useState(null);
    const [selectedMarker, setSelectedMarker] = useState(null);

    const circleRef = useRef(null);
    const centerMarkerRef = useRef(null);

    const onLoad = useCallback((m) => { setMap(m); if (mapRef) mapRef.current = m; }, [mapRef]);
    const onUnmount = useCallback(() => { setMap(null); if (mapRef) mapRef.current = null; }, [mapRef]);

    const handleMapClick = useCallback((e) => {
        setSelectedMarker(null);
        if (onMapClick) onMapClick(e);
    }, [onMapClick]);

    useEffect(() => {
        if (map && center && typeof center.lat === 'number') map.panTo(center);
    }, [map, center]);

    const circleCenter = useMemo(() => {
        if (userLocations && userLocations.length > 0) {
            const idx = (selectedLocation || 1) - 1;
            const loc = userLocations[idx] || userLocations[0];
            return { lat: parseFloat(loc.latitude), lng: parseFloat(loc.longitude) };
        }
        return userLocation || defaultCenter;
    }, [userLocation, userLocations, selectedLocation]);

    useEffect(() => {
        if (map && !isNaN(circleCenter.lat)) map.panTo(circleCenter);
    }, [map, circleCenter, selectedLocation]);

    useEffect(() => {
        if (!map || !window.google || isNaN(circleCenter.lat)) return;
        if (circleRef.current) { circleRef.current.setMap(null); circleRef.current = null; }
        if (centerMarkerRef.current) { centerMarkerRef.current.setMap(null); centerMarkerRef.current = null; }

        if (radius < 100) {
            circleRef.current = new window.google.maps.Circle({
                center: circleCenter, radius: radius * 1000, map,
                fillColor: '#4a90e2', fillOpacity: 0.25,
                strokeColor: 'transparent', strokeOpacity: 0, strokeWeight: 0,
            });
        }

        centerMarkerRef.current = new window.google.maps.Marker({
            position: circleCenter, map, zIndex: 999,
            icon: {
                path: window.google.maps.SymbolPath.CIRCLE,
                scale: 6, fillColor: '#001C64', fillOpacity: 1,
                strokeColor: '#ffffff', strokeWeight: 2,
            },
        });

        return () => {
            if (circleRef.current) { circleRef.current.setMap(null); circleRef.current = null; }
            if (centerMarkerRef.current) { centerMarkerRef.current.setMap(null); centerMarkerRef.current = null; }
        };
    }, [map, circleCenter.lat, circleCenter.lng, radius, selectedLocation]);

    const processedMarkers = useMemo(() => {
        if (!isLoaded || !window.google) return [];
        return processMarkers(items);
    }, [items, isLoaded]);

    if (loadError) return (
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, textAlign: 'center' }}>
            <p>Google Maps API key missing or invalid.</p>
        </div>
    );

    if (!isLoaded) return (
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            Loading Map...
        </div>
    );

    const validCenter = {
        lat: typeof center?.lat === 'number' ? center.lat : defaultCenter.lat,
        lng: typeof center?.lng === 'number' ? center.lng : defaultCenter.lng,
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
                {/* Location + Zoom controls */}
                <div className="map-custom-controls">
                    <div className="location-buttons">
                        {userLocations && userLocations.length > 0 ? (
                            userLocations.map((_, i) => {
                                const num = i + 1;
                                return (
                                    <button key={`loc-${num}`}
                                        className={`loc-btn ${selectedLocation === num ? 'active' : ''}`}
                                        onClick={() => {
                                            const loc = userLocations[i];
                                            if (map) map.panTo({ lat: parseFloat(loc.latitude), lng: parseFloat(loc.longitude) });
                                            if (onLocationChange) onLocationChange(num);
                                        }}
                                    >{num}</button>
                                );
                            })
                        ) : (
                            <button className={`loc-btn ${selectedLocation === 1 ? 'active' : ''}`}
                                onClick={() => {
                                    if (onLocationChange) onLocationChange(1);
                                    if (onGuestLocationClick) onGuestLocationClick();
                                }}
                            >1</button>
                        )}
                    </div>
                    <div className="zoom-buttons">
                        <button className="zoom-btn" onClick={() => map && map.setZoom(map.getZoom() + 1)}>+</button>
                        <button className="zoom-btn" onClick={() => map && map.setZoom(map.getZoom() - 1)}>-</button>
                    </div>
                </div>

                {/* GPS blue dot - Removed to prevent redundant/ghost markers on location switch */}

                {/* Ad Markers — individual, no clustering */}
                {processedMarkers.map((ad, idx) => {
                    if (!ad.latitude || !ad.longitude) return null;

                    const activityData = ACTIVITY_COLORS[ad.activity_id] || ACTIVITY_COLORS[1];
                    const hasVisibilityBadge = ad.badges && ad.badges.some(b => b.type === 'visibility');
                    const markerColor = hasVisibilityBadge ? '#FF0000' : activityData.color;
                    const isSelected = selectedMarker && selectedMarker.id === ad.id && selectedMarker.locationId === ad.locationId;
                    const isPulsed = hoveredProductId === ad.id;

                    return (
                        <Marker
                            key={ad.locationId ? `${ad.id}-${ad.locationId}` : `${ad.id}-${idx}`}
                            position={{ lat: parseFloat(ad.latitude), lng: parseFloat(ad.longitude) }}
                            zIndex={isSelected ? 200 : isPulsed ? 150 : (hasVisibilityBadge ? 100 : 10)}
                            icon={buildMarkerIcon(markerColor, activityData.label, isSelected, isPulsed)}
                            onClick={() => {
                                setSelectedMarker({ ...ad });
                                if (map) {
                                    const z = map.getZoom();
                                    const latOffset = 0.003 / Math.pow(2, z - 14);
                                    map.panTo({ lat: parseFloat(ad.latitude) + latOffset, lng: parseFloat(ad.longitude) });
                                }
                                if (onMarkerClick) onMarkerClick(ad);
                            }}
                            onMouseOver={() => onMarkerHover && onMarkerHover(ad.id)}
                            onMouseOut={() => onMarkerHoverEnd && onMarkerHoverEnd()}
                        />
                    );
                })}

                {/* Callout: full image → title → price / distance */}
                {selectedMarker && (
                    <InfoWindow
                        position={{ lat: parseFloat(selectedMarker.latitude), lng: parseFloat(selectedMarker.longitude) }}
                        onCloseClick={() => setSelectedMarker(null)}
                        options={{ pixelOffset: new window.google.maps.Size(0, -16), maxWidth: 200 }}
                    >
                        <div
                            className="map-callout"
                            onClick={() => {
                                if (onProductPress) onProductPress(selectedMarker);
                                else window.location.href = `/product/${selectedMarker.id}`;
                            }}
                        >
                            {/* Full-width image */}
                            <div className="map-callout-full-img">
                                {selectedMarker.images && selectedMarker.images[0] ? (
                                    <img src={selectedMarker.images[0]} alt={selectedMarker.title} />
                                ) : (
                                    <div className="map-callout-no-img">📷</div>
                                )}
                            </div>
                            {/* Details below */}
                            <div className="map-callout-details">
                                <p className="map-callout-title">{selectedMarker.title}</p>
                                <div className="map-callout-meta">
                                    <span className="map-callout-price">£{selectedMarker.price}</span>
                                    {selectedMarker.distance != null && (
                                        <span className="map-callout-distance">{parseFloat(selectedMarker.distance).toFixed(1)} km</span>
                                    )}
                                </div>
                                <p className="map-callout-tap">Tap to view details →</p>
                            </div>
                        </div>
                    </InfoWindow>
                )}
            </GoogleMap>
        </div>
    );
};

export default React.memo(MapView);

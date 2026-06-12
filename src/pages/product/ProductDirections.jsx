import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, MapPin, Navigation, Loader2, Clock, Info, Heart, Star, Tag, Compass } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import advertisementService from '../../services/advertisementService';
import { GoogleMap, useJsApiLoader, DirectionsRenderer } from '@react-google-maps/api';
import './ProductDirections.css';

const CONDITION_LABELS = {
    'new': 'Brand New',
    'like-new': 'Like New',
    'like_new': 'Like New',
    'good': 'Good',
    'fair': 'Fair'
};

const ProductDirections = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Map directions states
    const [travelMode, setTravelMode] = useState('WALKING'); // WALKING | DRIVING
    const [originCoordinates, setOriginCoordinates] = useState(null);
    const [directionsResponse, setDirectionsResponse] = useState(null);
    const [steps, setSteps] = useState([]);
    const [distanceText, setDistanceText] = useState('');
    const [durationText, setDurationText] = useState('');
    const [loadingDirections, setLoadingDirections] = useState(false);

    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
        libraries: ['places']
    });

    // Fetch product details
    const fetchProduct = useCallback(async () => {
        try {
            setLoading(true);
            const response = await advertisementService.getAdvertisementDetails(id);
            if (response.success && response.data && response.data.advertisement) {
                setProduct(response.data.advertisement);
            } else {
                setError('Product not found');
            }
        } catch (err) {
            console.error('Error fetching product details:', err);
            setError('Failed to load product details');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        if (id) {
            fetchProduct();
        }
    }, [id, fetchProduct]);

    // Route calculation helper
    const calculateRoute = useCallback((origin, mode) => {
        if (!window.google || !product || !product.latitude || !product.longitude) {
            setLoadingDirections(false);
            return;
        }

        const directionsService = new window.google.maps.DirectionsService();
        const dest = { lat: parseFloat(product.latitude), lng: parseFloat(product.longitude) };

        directionsService.route(
            {
                origin: origin,
                destination: dest,
                travelMode: window.google.maps.TravelMode[mode]
            },
            (result, status) => {
                setLoadingDirections(false);
                if (status === window.google.maps.DirectionsStatus.OK) {
                    setDirectionsResponse(result);
                    const route = result.routes[0];
                    const leg = route.legs[0];
                    setSteps(leg.steps);
                    setDistanceText(leg.distance.text);
                    setDurationText(leg.duration.text);
                } else {
                    console.error("Directions lookup failed:", status);
                }
            }
        );
    }, [product]);

    // Find and set location coordinates
    const loadLocationsAndRoute = useCallback(async () => {
        if (!product) return;
        setLoadingDirections(true);

        let coords = null;

        // 1. Try to get logged-in user location from account locations list
        if (isAuthenticated) {
            try {
                const response = await advertisementService.getUserLocations();
                if (response.success && response.data.locations && response.data.locations.length > 0) {
                    const defaultLoc = response.data.locations.find(l => l.is_default) || response.data.locations[0];
                    if (defaultLoc && defaultLoc.latitude && defaultLoc.longitude) {
                        coords = {
                            lat: parseFloat(defaultLoc.latitude),
                            lng: parseFloat(defaultLoc.longitude)
                        };
                    }
                }
            } catch (err) {
                console.error("Error fetching user locations for directions:", err);
            }
        }

        // 2. Fallback to browser geolocation
        if (!coords && navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const browserCoords = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };
                    setOriginCoordinates(browserCoords);
                    calculateRoute(browserCoords, travelMode);
                },
                (error) => {
                    console.warn("Browser geolocation failed:", error);
                    const fallbackCoords = { lat: 51.5074, lng: -0.1278 }; // Default London
                    setOriginCoordinates(fallbackCoords);
                    calculateRoute(fallbackCoords, travelMode);
                }
            );
            return;
        }

        if (coords) {
            setOriginCoordinates(coords);
            calculateRoute(coords, travelMode);
        } else {
            const fallbackCoords = { lat: 51.5074, lng: -0.1278 };
            setOriginCoordinates(fallbackCoords);
            calculateRoute(fallbackCoords, travelMode);
        }
    }, [product, isAuthenticated, travelMode, calculateRoute]);

    // Calculate route when product loads or travelMode changes
    useEffect(() => {
        if (product) {
            if (!originCoordinates) {
                loadLocationsAndRoute();
            } else {
                calculateRoute(originCoordinates, travelMode);
            }
        }
    }, [product, travelMode, originCoordinates, loadLocationsAndRoute, calculateRoute]);

    const getImageUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('/')) {
            const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
            return `${baseUrl}${url}`;
        }
        return url;
    };

    if (loading) {
        return (
            <div className="directions-page-loading">
                <Loader2 className="spin" size={40} />
                <p>Loading routing engine...</p>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="directions-page-error container">
                <h2>Error loading route</h2>
                <p>{error || 'Product not found'}</p>
                <button className="btn-directions-back" onClick={() => navigate(-1)}>
                    <ChevronLeft size={18} /> Go Back
                </button>
            </div>
        );
    }

    const itemImage = product.primary_image || (product.images && product.images[0]) || '';

    return (
        <div className="product-directions-page">
            <div className="directions-container container">
                
                {/* Back Button Header */}
                <div className="directions-page-navigation">
                    <button className="directions-back-link-btn" onClick={() => navigate(`/product/${product.id}`)}>
                        <ChevronLeft size={20} />
                        <span>Back to Item Details</span>
                    </button>
                    <div className="navigation-title-group">
                        <Compass className="nav-compass-icon" size={24} />
                        <h2>Get Directions</h2>
                    </div>
                </div>

                {/* Product Preview Card */}
                <div className="product-preview-nav-card" onClick={() => navigate(`/product/${product.id}`)}>
                    <div className="preview-image-wrapper">
                        {itemImage ? (
                            <img src={getImageUrl(itemImage)} alt={product.title} />
                        ) : (
                            <div className="preview-placeholder-img">No Image</div>
                        )}
                    </div>
                    <div className="preview-details">
                        <span className="preview-category">{product.category_name || 'Item'}</span>
                        <h3 className="preview-title">{product.title}</h3>
                        <div className="preview-meta-row">
                            <span className="preview-price">£{parseFloat(product.price).toFixed(2)}</span>
                            {product.condition && (
                                <span className={`preview-condition cond-${product.condition}`}>
                                    {CONDITION_LABELS[product.condition] || product.condition}
                                </span>
                            )}
                        </div>
                        <div className="preview-seller">
                            <MapPin size={12} />
                            <span>Seller: <strong>{product.seller_name || product.user_name || 'Mike Round'}</strong></span>
                        </div>
                    </div>
                </div>

                {/* Split Main View */}
                <div className="directions-split-view">
                    
                    {/* Interactive Google Map Panel */}
                    <div className="directions-map-panel">
                        {isLoaded ? (
                            <GoogleMap
                                mapContainerStyle={{ width: '100%', height: '100%', borderRadius: '16px' }}
                                center={originCoordinates || { lat: parseFloat(product.latitude), lng: parseFloat(product.longitude) }}
                                zoom={14}
                                options={{
                                    disableDefaultUI: false,
                                    zoomControl: true,
                                    mapTypeControl: false,
                                    streetViewControl: false,
                                    fullscreenControl: true
                                }}
                            >
                                {directionsResponse && (
                                    <DirectionsRenderer
                                        options={{
                                            directions: directionsResponse
                                        }}
                                    />
                                )}
                            </GoogleMap>
                        ) : (
                            <div className="directions-map-loader">
                                <Loader2 className="spin" size={32} />
                                <p>Loading map layer...</p>
                            </div>
                        )}
                    </div>

                    {/* Step-by-Step Directions Instructions Panel */}
                    <div className="directions-instructions-panel">
                        
                        {/* Travel Mode Toggle Controls */}
                        <div className="mode-toggle-bar">
                            <button
                                type="button"
                                className={`mode-toggle-btn ${travelMode === 'WALKING' ? 'active' : ''}`}
                                onClick={() => setTravelMode('WALKING')}
                            >
                                <span className="mode-icon">🚶</span> Walking
                            </button>
                            <button
                                type="button"
                                className={`mode-toggle-btn ${travelMode === 'DRIVING' ? 'active' : ''}`}
                                onClick={() => setTravelMode('DRIVING')}
                            >
                                <span className="mode-icon">🚗</span> Driving
                            </button>
                        </div>

                        {/* Route Summary */}
                        <div className="route-stats-summary">
                            <div className="stat-card">
                                <Navigation size={18} className="stat-icon" />
                                <div className="stat-text">
                                    <span className="stat-label">DISTANCE</span>
                                    <span className="stat-value">{distanceText || 'Calculating...'}</span>
                                </div>
                            </div>
                            <div className="stat-card">
                                <Clock size={18} className="stat-icon" />
                                <div className="stat-text">
                                    <span className="stat-label">EST. TIME</span>
                                    <span className="stat-value">{durationText || 'Calculating...'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Steps List */}
                        <div className="steps-instructions-container">
                            <h4>Step-by-Step Navigation</h4>
                            <div className="steps-scroll-area">
                                {loadingDirections ? (
                                    <div className="steps-loader-placeholder">
                                        <Loader2 className="spin" size={24} />
                                        <p>Analyzing routes...</p>
                                    </div>
                                ) : steps && steps.length > 0 ? (
                                    <div className="steps-list-wrapper">
                                        {steps.map((step, idx) => (
                                            <div key={idx} className="navigation-step-item">
                                                <div className="step-badge">{idx + 1}</div>
                                                <div className="step-info-block">
                                                    <span 
                                                        className="step-desc-text" 
                                                        dangerouslySetInnerHTML={{ __html: step.instructions }} 
                                                    />
                                                    <span className="step-distance-metric">{step.distance.text}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="steps-empty-placeholder">
                                        <Info size={16} />
                                        <p>Enable location permissions or select a travel mode above to calculate path.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>

                </div>

            </div>
        </div>
    );
};

export default ProductDirections;

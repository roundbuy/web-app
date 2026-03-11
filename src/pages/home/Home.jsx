import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import MapView from '../../components/map/MapView';
import ViewToggle from '../../components/common/ViewToggle';
import CategoryFilterBar from '../../components/filters/CategoryFilterBar';
import FilterChipBar from '../../components/filters/FilterChipBar';
import FilterPopup from '../../components/filters/FilterPopup';
import StandardProductCard from '../../components/products/StandardProductCard';
import PromotionsGrid from '../../components/products/PromotionsGrid';
import ShowcaseCarousel from '../../components/products/ShowcaseCarousel';
import HomeMarketCarousel from '../../components/products/HomeMarketCarousel';
import BannerAdCard from '../../components/products/BannerAdCard';
import SectionHeader from '../../components/products/SectionHeader';
import advertisementService from '../../services/advertisementService';
import './Home.css';

const Home = () => {
    const { isAuthenticated, user } = useAuth();
    const navigate = useNavigate();
    const mapRef = useRef(null);

    // View mode state
    const [viewMode, setViewMode] = useState('list'); // Default to 'list' as requested

    // Data state
    const [advertisements, setAdvertisements] = useState([]);
    const [filterOptions, setFilterOptions] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Location state
    const [userLocations, setUserLocations] = useState([]);
    const [selectedLocation, setSelectedLocation] = useState(1);
    const [mapCenter, setMapCenter] = useState({ lat: 26.77777, lng: 81.0817 });
    const [mapZoom, setMapZoom] = useState(12);

    // Filter state
    const [filters, setFilters] = useState({
        search: '',
        category_id: null,
        activity_id: [],
        condition_id: [],
        gender_id: [],
        min_price: null,
        max_price: null,
        radius: 2.5, // Matching screenshot 3 (2.5km)
        sort: 'views',
        order: 'DESC',
        page: 1,
        limit: 50
    });

    // Modal/Popup state
    const [activeModal, setActiveModal] = useState(null); // 'category', 'price', 'distance', etc.

    const fetchFilterOptions = async () => {
        try {
            const response = await advertisementService.getFilters();
            if (response.success) {
                setFilterOptions(response.data);
            }
        } catch (err) {
            console.error('Error fetching filter options:', err);
        }
    };

    const fetchUserLocations = async () => {
        try {
            const response = await advertisementService.getUserLocations();
            if (response.success && response.data.locations) {
                const locations = response.data.locations;
                setUserLocations(locations);
                if (locations.length > 0) {
                    const first = locations[0];
                    setMapCenter({ lat: parseFloat(first.latitude), lng: parseFloat(first.longitude) });
                }
            }
        } catch (err) {
            console.error('Error fetching locations:', err);
        }
    };

    const fetchAdvertisements = async () => {
        if (!isAuthenticated) return;
        try {
            setLoading(true);
            const activeLoc = userLocations[selectedLocation - 1] || userLocations[0];
            const params = {
                ...filters,
                latitude: activeLoc ? parseFloat(activeLoc.latitude) : mapCenter.lat,
                longitude: activeLoc ? parseFloat(activeLoc.longitude) : mapCenter.lng,
            };

            console.log('Fetching advertisements with params:', params);
            const response = await advertisementService.browseAdvertisements(params);
            console.log('Advertisement response:', response);

            if (response.success) {
                setAdvertisements(response.data.advertisements || []);
            }
        } catch (err) {
            console.error('Error fetching ads:', err);
            setError('Failed to load advertisements');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAuthenticated) {
            fetchFilterOptions();
            fetchUserLocations();
        }
    }, [isAuthenticated]);

    useEffect(() => {
        if (isAuthenticated) {
            fetchAdvertisements();
        }
    }, [isAuthenticated, filters, selectedLocation]);

    const handleFilterPress = (type) => {
        console.log('Filter pressed:', type);
        setActiveModal(type === activeModal ? null : type);
    };

    const handleFilterApply = (values) => {
        const type = activeModal;
        let newFilters = { ...filters };

        switch (type) {
            case 'distance':
                newFilters.radius = values[0];
                break;
            case 'price':
                newFilters.min_price = values[0];
                newFilters.max_price = values[1];
                break;
            case 'category':
                newFilters.category_id = values[0];
                break;
            case 'activity':
                newFilters.activity_id = values;
                break;
            default:
                newFilters[`${type}_id`] = values;
        }

        setFilters(newFilters);
        setActiveModal(null);
    };

    const updateRadius = (newRadius) => {
        setFilters(prev => ({ ...prev, radius: newRadius }));
    };

    const handleProductPress = (ad) => {
        navigate(`/product/${ad.id}`);
    };

    if (!isAuthenticated) {
        return (
            <div className="home-root unauth-landing">
                {/* Hero Section */}
                <div className="landing-hero" style={{
                    padding: '4rem 1rem',
                    textAlign: 'center',
                    background: 'linear-gradient(135deg, #f0f7ff 0%, #ffffff 100%)',
                    borderBottom: '1px solid #e5e7eb'
                }}>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '1rem', color: '#111827' }}>
                        Welcome to <span style={{ color: '#0026ff' }}>Round</span><span style={{ color: '#ff6200' }}>Buy</span>
                    </h1>
                    <p style={{ fontSize: '1.25rem', color: '#4b5563', maxWidth: '600px', margin: '0 auto 2rem auto' }}>
                        Discover amazing products around you. Sell what you don't need, buy what you love.
                    </p>
                    <div className="auth-buttons" style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <button
                            className="btn btn-primary btn-large"
                            style={{ padding: '0.75rem 2rem', fontSize: '1.125rem' }}
                            onClick={() => navigate('/register')}
                        >
                            Sign Up Now
                        </button>
                        <button
                            className="btn btn-secondary btn-large"
                            style={{ padding: '0.75rem 2rem', fontSize: '1.125rem', backgroundColor: 'white', color: '#374151', border: '1px solid #d1d5db' }}
                            onClick={() => navigate('/login')}
                        >
                            Log In
                        </button>
                    </div>
                </div>

                {/* Features Section */}
                <div className="landing-features" style={{ padding: '4rem 1rem', maxWidth: '1200px', margin: '0 auto' }}>
                    <h2 style={{ textAlign: 'center', fontSize: '2rem', marginBottom: '3rem', color: '#111827' }}>How it works</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                        <div style={{ textAlign: 'center', padding: '2rem', background: '#f9fafb', borderRadius: '12px' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📍</div>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Find Locally</h3>
                            <p style={{ color: '#6b7280' }}>Discover items exactly where you are using our interactive map.</p>
                        </div>
                        <div style={{ textAlign: 'center', padding: '2rem', background: '#f9fafb', borderRadius: '12px' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💬</div>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Chat Securely</h3>
                            <p style={{ color: '#6b7280' }}>Negotiate and communicate safely through our built-in chat.</p>
                        </div>
                        <div style={{ textAlign: 'center', padding: '2rem', background: '#f9fafb', borderRadius: '12px' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🤝</div>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Trade Confidently</h3>
                            <p style={{ color: '#6b7280' }}>Secure payments and reliable dispute resolution protect every deal.</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const getModalOptions = () => {
        if (!filterOptions) return [];
        switch (activeModal) {
            case 'category': return filterOptions.categories;
            case 'activity': return filterOptions.activities;
            case 'condition': return filterOptions.conditions;
            case 'gender': return filterOptions.genders;
            default: return [];
        }
    };

    const getCurrentModalValues = () => {
        switch (activeModal) {
            case 'distance': return [filters.radius];
            case 'price': return [filters.min_price, filters.max_price];
            case 'category': return [filters.category_id];
            case 'activity': return filters.activity_id;
            case 'condition': return filters.condition_id;
            case 'gender': return filters.gender_id;
            default: return [];
        }
    };

    // Extract all products from sections for the map
    const getAllProducts = () => {
        return advertisements.flatMap(section => {
            if (section.products) return section.products;
            if (section.users) return section.users.flatMap(u => u.products);
            if (section.type === 'standard' || !section.type) return [section];
            return [];
        });
    };

    const allProducts = getAllProducts();

    return (
        <div className="home-root">
            <CategoryFilterBar
                categories={filterOptions?.categories || []}
                activeCategory={filters.category_id}
                onCategoryChange={(cat) => setFilters({ ...filters, category_id: cat })}
            />
            <FilterChipBar
                onFilterPress={handleFilterPress}
                activeFilters={filters}
                hitsCount={allProducts.length}
            />

            {/* Filter Popups */}
            <FilterPopup
                type={activeModal}
                isOpen={!!activeModal}
                onClose={() => setActiveModal(null)}
                onApply={handleFilterApply}
                currentValues={getCurrentModalValues()}
                options={getModalOptions()}
            />

            <div className="container home-container">
                <div className="home-content">
                    {viewMode === 'map' ? (
                        <div className="map-wrapper">
                            <MapView
                                items={allProducts}
                                userLocations={userLocations}
                                userLocation={mapCenter}
                                selectedLocation={selectedLocation}
                                onLocationChange={setSelectedLocation}
                                center={mapCenter}
                                zoom={mapZoom}
                                radius={filters.radius}
                                mapRef={mapRef}
                            />
                        </div>
                    ) : (
                        <div className="product-view">
                            <div className="results-count">
                                {allProducts.length} hits
                            </div>

                            {allProducts.length === 0 ? (
                                <div className="no-hits-message">
                                    <h3>No products found</h3>
                                    <p>Try increasing your search radius or changing filters.</p>
                                </div>
                            ) : advertisements.some(s => s.type) ? (
                                advertisements.map((section, idx) => {
                                    switch (section.type) {
                                        case 'section_header':
                                            return <SectionHeader key={idx} title={section.title} />;
                                        case 'horizontal_line':
                                            return <hr key={idx} className="section-divider" style={{ border: 'none', borderTop: '2px solid #e0e0e0', margin: '16px 0' }} />;
                                        case 'banner':
                                            return <BannerAdCard key={idx} banner={section} />;
                                        case 'showcase':
                                            return <ShowcaseCarousel key={idx} showcase={section} onProductPress={handleProductPress} />;
                                        case 'homemarket_group':
                                        case 'homemarket':
                                            return <HomeMarketCarousel key={idx} homemarketGroup={section} onProductPress={handleProductPress} />;
                                        case 'promotions':
                                            return <PromotionsGrid key={idx} promotions={section.products} onProductPress={handleProductPress} />;
                                        case 'standard':
                                            return (
                                                <StandardProductCard
                                                    key={idx}
                                                    products={section.products}
                                                    onProductPress={handleProductPress}
                                                />
                                            );
                                        default:
                                            return null;
                                    }
                                })
                            ) : (
                                <StandardProductCard
                                    products={advertisements}
                                    onProductPress={handleProductPress}
                                />
                            )}
                        </div>
                    )}
                </div>

                <div className="bottom-controls">
                    <div className="distance-slider-container">
                        <input
                            type="range"
                            min="0"
                            max="100"
                            step="0.5"
                            value={filters.radius}
                            onChange={(e) => updateRadius(parseFloat(e.target.value))}
                            className="distance-slider"
                        />
                        <div className="slider-label">
                            <span>{filters.radius} km</span>
                            <button className="product-view-link" onClick={() => setViewMode(viewMode === 'map' ? 'list' : 'map')}>
                                {viewMode === 'map' ? 'Product view' : 'Map view'}
                            </button>
                        </div>
                    </div>
                    <ViewToggle viewMode={viewMode} onToggle={setViewMode} />
                </div>
            </div>
        </div>
    );
};

export default Home;

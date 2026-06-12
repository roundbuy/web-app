import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import MapView from '../../components/map/MapView';
import ViewToggle from '../../components/common/ViewToggle';
import CategoryFilterBar from '../../components/filters/CategoryFilterBar';
import FilterChipBar from '../../components/filters/FilterChipBar';
import FilterPopup from '../../components/filters/FilterPopup';
import GuestLocationModal from '../../components/modals/GuestLocationModal';
import CombinedFiltersModal from '../../components/modals/CombinedFiltersModal';
import StandardProductCard from '../../components/products/StandardProductCard';
import PromotionsGrid from '../../components/products/PromotionsGrid';
import ShowcaseCarousel from '../../components/products/ShowcaseCarousel';
import HomeMarketCarousel from '../../components/products/HomeMarketCarousel';
import BannerAdCard from '../../components/products/BannerAdCard';
import SectionHeader from '../../components/products/SectionHeader';
import * as advertisementService from '../../services/advertisementService';
import eventService from '../../services/eventService';
import api from '../../services/api';
import OnboardingTour from '../../components/onboarding/OnboardingTour';
import SEOSchema from '../../components/common/SEOSchema';
import Navbar from '../../components/layout/Navbar';
import './Home.css';

const Home = () => {
    const { isAuthenticated, user } = useAuth();
    const navigate = useNavigate();
    
    // Trending landing state
    const [trendingGalleries, setTrendingGalleries] = useState([]);
    const [trendingFeed, setTrendingFeed] = useState([]);
    const [activePopularTab, setActivePopularTab] = useState('all');
    const [trendingLoading, setTrendingLoading] = useState(false);
    const location = useLocation();
    const mapRef = useRef(null);
    // View mode state
    const [viewMode, setViewMode] = useState('both'); 
    
    // Hover sync state & callbacks
    const cardRefs = useRef({});
    const [hoveredProductId, setHoveredProductId] = useState(null);

    const handleMarkerHover = useCallback((id) => {
        setHoveredProductId(id);
        if (id && cardRefs.current[id]) {
            cardRefs.current[id].scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, []);

    // Data state
    const [advertisements, setAdvertisements] = useState([]);
    const [filterOptions, setFilterOptions] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [homeEvents, setHomeEvents] = useState([]);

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
        age_id: [],
        size_id: [],
        colour_id: [],
        measurement_unit_id: [],
        min_price: null,
        max_price: null,
        radius: 100, // 100 represents unlimited distance
        sort: 'views',
        order: 'DESC',
        page: 1,
        limit: 50
    });

    // Modal/Popup state
    const [activeModal, setActiveModal] = useState(null); // 'category', 'price', 'distance', etc.
    const [showGuestModal, setShowGuestModal] = useState(false);
    const [guestLocation, setGuestLocation] = useState(null);
    const [showTour, setShowTour] = useState(false);
    const [tourPhase, setTourPhase] = useState(isAuthenticated ? 2 : 1);
    const { categoryName, subcategoryName } = useParams();

    const slugify = (str) => 
        str?.toLowerCase()
            .replace(/[^\w\s-]/g, '') // remove non-word chars
            .replace(/[\s_]+/g, '-') // replace spaces/underscores with -
            .replace(/-+/g, '-') // collapse consecutive -
            .trim();

    // Sync URL params with filters
    useEffect(() => {
        if (filterOptions?.categories) {
            let updates = {};
            let hasChanges = false;

            if (categoryName) {
                const cat = filterOptions.categories.find(c => slugify(c.name) === categoryName);
                if (cat) {
                    if (filters.category_id !== cat.id) {
                        updates.category_id = cat.id;
                        hasChanges = true;
                    }

                    if (subcategoryName) {
                        const sub = cat.subcategories?.find(s => slugify(s.name) === subcategoryName);
                        if (sub && filters.subcategory_id !== sub.id) {
                            updates.subcategory_id = sub.id;
                            hasChanges = true;
                        }
                    } else if (filters.subcategory_id !== null) {
                        updates.subcategory_id = null;
                        hasChanges = true;
                    }
                }
            } else if (filters.category_id !== null || filters.subcategory_id !== null) {
                updates.category_id = null;
                updates.subcategory_id = null;
                hasChanges = true;
            }

            if (hasChanges) {
                setFilters(prev => ({ ...prev, ...updates }));
            }
        }
    }, [categoryName, subcategoryName, filterOptions]);

    useEffect(() => {
        // Update phase if authentication status changes during the session
        setTourPhase(isAuthenticated ? 2 : 1);
    }, [isAuthenticated]);

    useEffect(() => {
        // Only show tour for newcomers
        const tourStatus = localStorage.getItem('searchPageTourCompleted');
        if (!tourStatus) {
            // Delay slightly to allow the page to load
            const timer = setTimeout(() => setShowTour(true), 1500);
            return () => clearTimeout(timer);
        }
    }, []);

    // Effect to transition from Phase 1 to Phase 2 for guests
    useEffect(() => {
        if (!isAuthenticated && showTour && tourPhase === 1) {
            // If location is set or modal is closed, we transition to Phase 2
            if (guestLocation || !showGuestModal) {
                // Short delay to let the modal closing animation finish
                const timer = setTimeout(() => {
                    setTourPhase(2);
                }, 800);
                return () => clearTimeout(timer);
            }
        }
    }, [guestLocation, showGuestModal, isAuthenticated, showTour, tourPhase]);

    const handleTourFinish = () => {
        if (tourPhase === 1) {
            // If they skip Phase 1, move to Phase 2
            setTourPhase(2);
        } else {
            // If they finish Phase 2, we're done
            setShowTour(false);
            localStorage.setItem('searchPageTourCompleted', 'true');
        }
    };

    const handleSearch = (query) => {
        setFilters(prev => ({ ...prev, search: query }));
        navigate(`/search?q=${encodeURIComponent(query)}`);
    };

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
        try {
            setLoading(true);

            let queryLat = mapCenter.lat;
            let queryLng = mapCenter.lng;

            if (isAuthenticated) {
                const activeLoc = userLocations[selectedLocation - 1] || userLocations[0];
                if (activeLoc) {
                    queryLat = parseFloat(activeLoc.latitude);
                    queryLng = parseFloat(activeLoc.longitude);
                }
            } else if (guestLocation) {
                queryLat = guestLocation.lat;
                queryLng = guestLocation.lng;
            } else {
                // If no guest location is set yet, we still fetch, but it might just be the default center
            }

            // Serialize arrays to comma-separated strings for the backend
            const serializedFilters = { ...filters };
            ['activity_id', 'condition_id', 'gender_id', 'age_id', 'size_id', 'colour_id', 'measurement_unit_id'].forEach(key => {
                if (Array.isArray(serializedFilters[key])) {
                    serializedFilters[key] = serializedFilters[key].join(',');
                }
            });

            const params = {
                ...serializedFilters,
                radius: filters.radius >= 100 ? '' : filters.radius,
                latitude: queryLat,
                longitude: queryLng,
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

    const fetchHomeEvents = async () => {
        try {
            const res = await eventService.getAllEvents('upcoming');
            if (res.success && res.data.events) {
                setHomeEvents(res.data.events.slice(0, 3));
            }
        } catch (e) {
            console.error('Error fetching home events:', e);
        }
    };

    const fetchTrendingData = async () => {
        try {
            setTrendingLoading(true);
            const galleriesRes = await api.get('/trending/galleries');
            if (galleriesRes.data?.success) {
                setTrendingGalleries(galleriesRes.data.data.galleries || []);
            }
            
            let fetchType = activePopularTab;
            if (activePopularTab === 'all') {
                fetchType = 'general';
            }
            
            const feedRes = await api.get(`/trending/feed?type=${fetchType}&limit=6`);
            if (feedRes.data?.success) {
                setTrendingFeed(feedRes.data.data.items || []);
            }
        } catch (e) {
            console.error('Error fetching trending homepage data:', e);
        } finally {
            setTrendingLoading(false);
        }
    };

    useEffect(() => {
        fetchTrendingData();
    }, [activePopularTab]);

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const q = queryParams.get('q');
        if (q !== null && q !== filters.search) {
            setFilters(prev => ({ ...prev, search: q }));
        }
    }, [location.search]);

    useEffect(() => {
        fetchFilterOptions();
        if (isAuthenticated) {
            fetchUserLocations();
        } else {
            // Guest mode checks
            const storedGuestLoc = localStorage.getItem('guestLocation');
            if (storedGuestLoc) {
                const loc = JSON.parse(storedGuestLoc);
                setGuestLocation(loc);
                setMapCenter({ lat: loc.lat, lng: loc.lng });
            } else {
                setShowGuestModal(true);
            }
        }
        fetchHomeEvents();
    }, [isAuthenticated]);

    useEffect(() => {
        // Only fetch if authenticated OR if guest location is resolved (or we don't care and want to show default feed)
        // Let's fetch anyway, it will use default mapCenter if no guest location.
        fetchAdvertisements();
    }, [isAuthenticated, filters, selectedLocation, guestLocation]);

    const handleGuestLocationSet = (loc) => {
        setGuestLocation(loc);
        setMapCenter({ lat: loc.lat, lng: loc.lng });
        localStorage.setItem('guestLocation', JSON.stringify(loc));
    };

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



    const getModalOptions = () => {
        if (!filterOptions) return [];
        switch (activeModal) {
            case 'category': return filterOptions.categories;
            case 'activity': return filterOptions.activities;
            case 'condition': return filterOptions.conditions;
            case 'gender': return filterOptions.genders;
            case 'age': return filterOptions.ages;
            case 'size': return filterOptions.sizes;
            case 'colour': return filterOptions.colours;
            case 'measurement_unit': return filterOptions.measurement_units;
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
            case 'age': return filters.age_id;
            case 'size': return filters.size_id;
            case 'colour': return filters.colour_id;
            case 'measurement_unit': return filters.measurement_unit_id;
            default: return [];
        }
    };

    // Extract all products from sections for the map (deduped by id)

    const getAllProducts = () => {
        const seen = new Set();
        const products = [];
        
        if (!Array.isArray(advertisements)) return products;

        advertisements.forEach(item => {
            if (!item) return;

            // Handle Case A: It's a section object (assembled feed)
            if (item.type) {
                // Nested products array (promotions, standard, homemarket, etc.)
                if (Array.isArray(item.products)) {
                    item.products.forEach(p => {
                        if (p && p.id && !seen.has(p.id)) {
                            seen.add(p.id);
                            products.push(p);
                        }
                    });
                }
                // Nested users array (showcase)
                else if (Array.isArray(item.users)) {
                    item.users.forEach(u => {
                        (u.products || []).forEach(p => {
                            if (p && p.id && !seen.has(p.id)) {
                                seen.add(p.id);
                                products.push(p);
                            }
                        });
                    });
                }
            } 
            // Handle Case B: It's a plain product object (direct search results)
            else if (item.id) {
                if (!seen.has(item.id)) {
                    seen.add(item.id);
                    products.push(item);
                }
            }
        });

        // Map Listing Deduplication (seller_id + title combo, keeping closest distance)
        const dedupedByLocation = {};
        products.forEach(p => {
            const key = `${p.user_id}_${p.title}`;
            const existing = dedupedByLocation[key];
            if (!existing) {
                dedupedByLocation[key] = p;
            } else {
                const existingDist = existing.distance !== undefined && existing.distance !== null ? parseFloat(existing.distance) : Infinity;
                const currentDist = p.distance !== undefined && p.distance !== null ? parseFloat(p.distance) : Infinity;
                if (currentDist < existingDist) {
                    dedupedByLocation[key] = p;
                }
            }
        });

        return Object.values(dedupedByLocation);
    };

    const allProducts = getAllProducts();

    const renderMapView = () => (
        <div className={`map-wrapper ${viewMode === 'both' ? 'split-map' : ''}`}>
            <MapView
                items={advertisements}
                userLocations={userLocations}
                userLocation={mapCenter}
                selectedLocation={selectedLocation}
                onLocationChange={setSelectedLocation}
                center={mapCenter}
                zoom={mapZoom}
                radius={filters.radius}
                mapRef={mapRef}
                onProductPress={handleProductPress}
                hoveredProductId={hoveredProductId}
                onMarkerHover={handleMarkerHover}
                onMarkerHoverEnd={() => setHoveredProductId(null)}
                onGuestLocationClick={() => {
                    if (!isAuthenticated) setShowGuestModal(true);
                }}
            />
        </div>
    );

    const renderPopularSection = () => {
        return (
            <div className="popular-section-container">
                <div className="popular-header">
                    <h2>POPULAR ON ROUNDBUY</h2>
                </div>
                
                {/* Poshmark Style Sliding Tabs */}
                <div className="popular-tabs">
                    <button 
                        className={`popular-tab-btn ${activePopularTab === 'all' ? 'active' : ''}`}
                        onClick={() => setActivePopularTab('all')}
                    >
                        General
                    </button>
                    <button 
                        className={`popular-tab-btn ${activePopularTab === 'women' ? 'active' : ''}`}
                        onClick={() => setActivePopularTab('women')}
                    >
                        Women
                    </button>
                    <button 
                        className={`popular-tab-btn ${activePopularTab === 'men' ? 'active' : ''}`}
                        onClick={() => setActivePopularTab('men')}
                    >
                        Men
                    </button>
                    <button 
                        className={`popular-tab-btn ${activePopularTab === 'children' ? 'active' : ''}`}
                        onClick={() => setActivePopularTab('children')}
                    >
                        Children
                    </button>
                </div>

                {/* Curated Collections Slider */}
                <div className="popular-subtitle">TOP SELLING COLLECTIONS THIS WEEK</div>
                <div className="popular-collections-wrapper">
                    <div className="popular-collections-slider">
                        {trendingGalleries.map(g => (
                            <div 
                                key={g.id} 
                                className="popular-collection-card"
                                onClick={() => navigate(`/trending/gallery/${g.id}`)}
                            >
                                <img src={g.hero_image_url || 'https://placehold.co/600x800'} alt={g.name} />
                                <div className="collection-card-overlay">
                                    <h3>{g.name}</h3>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Algorithmic Trending Feed Grid */}
                <div className="popular-subtitle">TRENDING RIGHT NOW</div>
                <div className="popular-feed-grid">
                    {trendingLoading ? (
                        <div className="popular-grid-placeholder">Loading trending items...</div>
                    ) : trendingFeed.length > 0 ? (
                        trendingFeed.map(item => (
                            <div 
                                key={item.id} 
                                className="popular-feed-card"
                                onClick={() => navigate(`/product/${item.id}`)}
                            >
                                <div className="feed-card-image">
                                    <img src={item.images?.[0] || 'https://placehold.co/400'} alt={item.title} />
                                    {item.trending_score && (
                                        <div className="trending-score-badge">
                                            🔥 {item.trending_score}
                                        </div>
                                    )}
                                </div>
                                <div className="feed-card-info">
                                    <h4>{item.title}</h4>
                                    <p className="feed-card-price">${parseFloat(item.price).toFixed(2)}</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="popular-grid-placeholder">No trending items found in this section.</div>
                    )}
                </div>
                
                <div className="popular-view-all-container">
                    <button className="popular-view-all-btn" onClick={() => navigate('/trending')}>
                        Explore All Curated Galleries & Feeds
                    </button>
                </div>
            </div>
        );
    };

    const renderProductView = () => (
        <div className={`product-view ${viewMode === 'both' ? 'split-products' : ''}`}>
            {renderPopularSection()}
            {!isAuthenticated && (
                <div id="tour-location-setup" className="guest-location-header" onClick={() => setShowGuestModal(true)}>
                    <div className="guest-loc-indicator">
                        <div className="guest-loc-indicator-inner">1</div>
                    </div>
                    <div className="guest-loc-details">
                        <div className="guest-loc-name">{guestLocation?.name || 'Current Location'}</div>
                        <div className="guest-loc-change">Tap to change</div>
                    </div>
                </div>
            )}


            {allProducts.length === 0 ? (
                <div className="no-hits-message">
                    <h3>No products found</h3>
                    <p>Try increasing your search radius or changing filters.</p>
                </div>
            ) : advertisements.some(s => s.type) ? (
                advertisements.map((section, idx) => {
                    const hoverProps = {
                        hoveredProductId,
                        cardRefs,
                        onProductHover: (id) => setHoveredProductId(id),
                        onProductHoverEnd: () => setHoveredProductId(null),
                    };
                    switch (section.type) {
                        case 'banner':
                            return <BannerAdCard key={idx} banner={section} />;
                        case 'showcase':
                        case 'trending':
                            return <ShowcaseCarousel key={idx} showcase={section} onProductPress={handleProductPress} {...hoverProps} />;
                        case 'homemarket_group':
                        case 'homemarket':
                            return <HomeMarketCarousel key={idx} homemarketGroup={section} onProductPress={handleProductPress} {...hoverProps} />;
                        case 'promotions':
                            return <PromotionsGrid key={idx} promotions={section.products} onProductPress={handleProductPress} {...hoverProps} />;
                        case 'standard':
                            return (
                                <StandardProductCard
                                    key={idx}
                                    products={section.products}
                                    onProductPress={handleProductPress}
                                    {...hoverProps}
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
                    hoveredProductId={hoveredProductId}
                    cardRefs={cardRefs}
                    onProductHover={(id) => setHoveredProductId(id)}
                    onProductHoverEnd={() => setHoveredProductId(null)}
                />
            )}
            {/* Social Clubs Gallery */}
            {homeEvents.length > 0 && (
                <div className="home-social-clubs-section">
                    <div className="section-header">Social Clubs & Events</div>
                    <div className="social-clubs-gallery">
                        {homeEvents.map(event => (
                            <div key={event.id} className="club-card-mini" onClick={() => navigate('/social-clubs')}>
                                <img src={event.thumbnail_url || 'https://images.unsplash.com/photo-1584263347416-85a696b4eda7?auto=format&fit=crop&w=200&q=80'} alt={event.title} />
                                <div className="club-card-title">{event.title}</div>
                            </div>
                        ))}
                    </div>
                    <button className="view-all-clubs" onClick={() => navigate('/social-clubs')}>
                        View All Social Clubs
                    </button>
                </div>
            )}
        </div>
    );

    return (
        <div className="home-root">
            <SEOSchema type="Organization" />
            <CategoryFilterBar
                categories={filterOptions?.categories || []}
                activeCategory={filters.category_id}
                onCategoryChange={(catId) => {
                    if (!catId) {
                        navigate('/search');
                        return;
                    }
                    const cat = filterOptions.categories.find(c => c.id === catId);
                    if (cat) {
                        navigate(`/search/${slugify(cat.name)}`);
                    }
                }}
            />
            <FilterChipBar
                onFilterPress={handleFilterPress}
                activeFilters={filters}
                hitsCount={allProducts.length}
            />

            <FilterPopup
                type={activeModal}
                isOpen={!!activeModal && activeModal !== 'all'}
                onClose={() => setActiveModal(null)}
                onApply={handleFilterApply}
                currentValues={getCurrentModalValues()}
                options={getModalOptions()}
                userLocation={mapCenter}
                mapCenter={mapCenter}
                userLocations={userLocations}
                selectedLocation={selectedLocation}
                onLocationChange={setSelectedLocation}
            />

            <CombinedFiltersModal
                visible={activeModal === 'all'}
                onClose={() => setActiveModal(null)}
                filters={filters}
                onUpdateFilters={(newFilters) => {
                    setFilters(newFilters);
                }}
                filterOptions={filterOptions}
                onOpenModal={(type) => setActiveModal(type)}
            />

            <GuestLocationModal
                isOpen={showGuestModal}
                onClose={() => setShowGuestModal(false)}
                onLocationSet={handleGuestLocationSet}
            />

            <div className="container home-container">
                <div className={`home-content ${viewMode === 'both' ? 'both-view' : ''}`}>
                    {viewMode === 'map' && renderMapView()}
                    {viewMode === 'list' && renderProductView()}
                    {viewMode === 'both' && (
                        <>
                            <div className="split-view-products">
                                {renderProductView()}
                            </div>
                            <div className="split-view-map">
                                {renderMapView()}
                            </div>
                        </>
                    )}
                </div>

                <div className="bottom-controls">
                    <div id="tour-distance-slider" className="distance-slider-container">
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
                            <span>{filters.radius >= 100 ? 'Unlimited' : `${filters.radius} km`}</span>
                        </div>
                    </div>
                    <ViewToggle viewMode={viewMode} onToggle={setViewMode} />
                </div>
            </div>
            {showTour && (tourPhase === 2 || (tourPhase === 1 && showGuestModal)) && (
                <OnboardingTour 
                    onComplete={handleTourFinish}
                    onSkip={handleTourFinish}
                    isAuthenticated={isAuthenticated}
                    phase={tourPhase}
                />
            )}
        </div>
    );
};

export default Home;

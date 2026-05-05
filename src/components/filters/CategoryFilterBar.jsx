import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Shirt, 
    User, 
    Baby, 
    Sparkles, 
    Home as HomeIcon, 
    Tv, 
    Gamepad2, 
    Camera, 
    Dumbbell, 
    ChevronDown,
    LayoutGrid,
    Info,
    Smartphone,
    Laptop,
    Watch,
    Headphones,
    Coffee,
    Cloud,
    Book,
    Music,
    Film,
    Globe,
    Gem,
    Plane,
    Ticket
} from 'lucide-react';
import './CategoryFilterBar.css';

const iconMap = {
    'Men': Shirt,
    'Women': User,
    'Kids': Baby,
    'Designer': Sparkles,
    'Home': HomeIcon,
    'Electronics': Tv,
    'Entertainment': Gamepad2,
    'Hobbies & Collectables': Camera,
    'Sports': Dumbbell,
    'About': Info,
    'Our platform': Globe,
    'WATCHES & JEWELLERY': Watch,
    'TRAVEL': Plane,
    'SPORTS & ACCESSORIES': Dumbbell,
    'TICKETS, GIFT CARD': Ticket,
    'ELECTRONICS': Laptop,
    'HOME & LIFESTYLE': HomeIcon,
    'default': LayoutGrid
};

const CategoryFilterBar = ({ categories = [], activeCategory, onCategoryChange }) => {
    const navigate = useNavigate();
    const [hoveredCategoryId, setHoveredCategoryId] = useState(null);

    const slugify = (str) => 
        str?.toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_]+/g, '-')
            .replace(/-+/g, '-')
            .trim();

    const handleCategorySelect = (category, subcategory = null) => {
        const catSlug = slugify(category.name);
        if (subcategory) {
            const subSlug = slugify(subcategory.name);
            navigate(`/search/${catSlug}/${subSlug}`);
        } else {
            navigate(`/search/${catSlug}`);
        }
        setHoveredCategoryId(null);
    };

    const hoveredCategory = categories.find(c => c.id === hoveredCategoryId);

    return (
        <div 
            className="category-filter-bar" 
            id="tour-filters"
            onMouseLeave={() => setHoveredCategoryId(null)}
        >
            <div className="category-bar-container">
                <div className="category-tabs">
                    <button
                        className={`category-tab ${!activeCategory ? 'active' : ''}`}
                        onClick={() => navigate('/search')}
                        onMouseEnter={() => setHoveredCategoryId(null)}
                    >
                        <LayoutGrid size={18} className="cat-icon" />
                        <span>All</span>
                    </button>
                    
                    {categories.map((category) => {
                        const IconComponent = iconMap[category.name] || iconMap['default'];
                        const isActive = activeCategory === category.id;
                        
                        return (
                            <button
                                key={category.id}
                                className={`category-tab ${isActive ? 'active' : ''} ${hoveredCategoryId === category.id ? 'is-hovered' : ''}`}
                                onMouseEnter={() => setHoveredCategoryId(category.id)}
                                onClick={() => handleCategorySelect(category)}
                            >
                                <IconComponent size={18} className="cat-icon" />
                                <span>{category.name}</span>
                                {category.subcategories?.length > 0 && (
                                    <ChevronDown size={14} className="chevron-icon" />
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Mega Menu Dropdown at Bar Level */}
                {hoveredCategory && hoveredCategory.subcategories?.length > 0 && (
                    <div className="mega-menu-dropdown shadow-xl">
                        <div className="mega-menu-content">
                            <div className="mega-menu-header">
                                <div className="mega-menu-title-container">
                                    <span className="theme-dot"></span>
                                    <h4>Explore {hoveredCategory.name}</h4>
                                </div>
                                <button className="view-all-link" onClick={() => handleCategorySelect(hoveredCategory)}>
                                    View All {hoveredCategory.name}
                                    <ChevronDown size={14} style={{ transform: 'rotate(-90deg)' }} />
                                </button>
                            </div>
                            <div className="mega-menu-grid">
                                {hoveredCategory.subcategories.map((sub) => (
                                    <button
                                        key={sub.id}
                                        className="mega-menu-item"
                                        onClick={() => handleCategorySelect(hoveredCategory, sub)}
                                    >
                                        <span className="item-dot"></span>
                                        {sub.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CategoryFilterBar;

import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../../context/TranslationContext';
import { Search, ChevronRight, HelpCircle, Tag, Settings, X, Loader2, Info } from 'lucide-react';
import faqService from '../../../services/faqService';
import './CustomerSupport.css';

// Sub-Pages
import ContactSupport from './ContactSupport';

const CustomerSupport = ({ setSidebar }) => {
    const { t } = useTranslation();
    const [searchText, setSearchText] = useState('');
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [subcategories, setSubcategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [faqsLoading, setFaqsLoading] = useState(false);
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [showResults, setShowResults] = useState(false);
    
    // View state
    const [currentView, setCurrentView] = useState('main'); // 'main', 'contact'
    const [contactTopic, setContactTopic] = useState('Technical support');

    // Initial load: Fetch categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                setLoading(true);
                const response = await faqService.getCategories();
                if (response.success) {
                    const fetchedCategories = response.data?.categories || [];
                    setCategories(fetchedCategories);
                    // Select first category by default if available
                    if (fetchedCategories.length > 0 && !selectedCategory) {
                        handleCategorySelect(fetchedCategories[0]);
                    }
                }
            } catch (error) {
                console.error('Error fetching FAQ categories:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    // Selection handler
    const handleCategorySelect = async (category) => {
        setSelectedCategory(category);
        setShowResults(false);
        setSearchText('');
        setCurrentView('main');
        
        try {
            setFaqsLoading(true);
            const response = await faqService.getFaqsByCategory(category.id);
            if (response.success) {
                setSubcategories(response.data?.category?.subcategories || []);
            } else {
                setSubcategories([]);
            }
        } catch (error) {
            console.error('Error fetching FAQs:', error);
            setSubcategories([]);
        } finally {
            setFaqsLoading(false);
        }
    };

    // Search handler
    useEffect(() => {
        const debounce = setTimeout(() => {
            if (searchText.length >= 2) {
                handleSearch();
            } else if (searchText.length === 0) {
                setShowResults(false);
                setSearchResults([]);
            }
        }, 500);

        return () => clearTimeout(debounce);
    }, [searchText]);

    const handleSearch = async () => {
        try {
            setSearching(true);
            setShowResults(true);
            setCurrentView('main');
            const response = await faqService.searchFaqs(searchText);
            if (response.success) {
                setSearchResults(response.data?.results || []);
            }
        } catch (error) {
            console.error('Error searching FAQs:', error);
            setSearchResults([]);
        } finally {
            setSearching(false);
        }
    };

    const handleContactOptionPress = (option) => {
        let topic = 'General inquiry';
        if (option === 'resolution') topic = 'Account issues';
        if (option === 'technical') topic = 'Technical support';
        if (option === 'contact') topic = 'General inquiry';
        
        setContactTopic(topic);
        setCurrentView('contact');
    };

    // Sidebar integration
    useEffect(() => {
        if (setSidebar) {
            setSidebar(
                <aside className="cs-sidebar">
                    <h4 className="cs-sidebar-title">{t('Support Types')}</h4>
                    {loading ? (
                        <div className="cs-loading-mini"><Loader2 className="cs-spinner" /></div>
                    ) : (
                        <div className="cs-category-nav">
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    className={`cs-nav-item ${selectedCategory?.id === cat.id && !showResults && currentView === 'main' ? 'active' : ''}`}
                                    onClick={() => handleCategorySelect(cat)}
                                >
                                    <span>{cat.name}</span>
                                    <ChevronRight size={16} />
                                </button>
                            ))}
                        </div>
                    )}
                </aside>
            );
        }
        return () => {
            if (setSidebar) setSidebar(null);
        };
    }, [setSidebar, loading, categories, selectedCategory, showResults, currentView, t]);

    if (currentView === 'contact') {
        return <ContactSupport onBack={() => setCurrentView('main')} initialTopic={contactTopic} />;
    }

    return (
        <div className="customer-support-wrapper">
            <h3 className="cs-main-heading">{t('account.support', 'Customer Support')}</h3>

            <div className="cs-search-section">
                <div className="cs-search-bar">
                    <Search size={20} color="#6b7280" className="cs-search-icon" />
                    <input
                        type="text"
                        className="cs-search-input"
                        placeholder={t('account.search_help', 'Search questions, keywords or topics')}
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                    />
                    {searchText.length > 0 && (
                        <button className="cs-clear-btn" onClick={() => { setSearchText(''); setShowResults(false); }}>
                            <X size={18} color="#6b7280" />
                        </button>
                    )}
                </div>
            </div>

            <div className="cs-two-pane-layout">
                <main className="cs-main-content">
                    {showResults ? (
                        <div className="cs-results-container">
                            <h4 className="cs-content-title">{t('Search Results')}</h4>
                            {searching ? (
                                <div className="cs-center-state"><Loader2 className="cs-spinner" size={32} /></div>
                            ) : searchResults.length === 0 ? (
                                <div className="cs-empty-state">
                                    <Search size={48} color="#d1d5db" />
                                    <p>{t('No results found for')} "{searchText}"</p>
                                </div>
                            ) : (
                                <div className="cs-faq-list">
                                    {searchResults.map((item) => (
                                        <div key={item.id} className="cs-faq-item">
                                            <h5 className="cs-faq-q">{item.question}</h5>
                                            <div className="cs-faq-a" dangerouslySetInnerHTML={{ __html: item.answer }} />
                                            <span className="cs-faq-breadcrumbs">{item.category_name} › {item.subcategory_name}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="cs-faq-container">
                            <h4 className="cs-content-title">{selectedCategory?.name || t('Select a Category')}</h4>
                            {faqsLoading ? (
                                <div className="cs-center-state"><Loader2 className="cs-spinner" size={32} /></div>
                            ) : subcategories.length === 0 ? (
                                <div className="cs-empty-state">
                                    <Info size={48} color="#d1d5db" />
                                    <p>{t('No FAQs found for this category')}</p>
                                </div>
                            ) : (
                                <div className="cs-subcategory-list">
                                    {subcategories.map((sub) => (
                                        <div key={sub.id} className="cs-subcategory-group">
                                            {subcategories.length > 1 && (
                                                <h5 className="cs-subcategory-name">{sub.name}</h5>
                                            )}
                                            <div className="cs-faq-list">
                                                {sub.faqs?.map((faq) => (
                                                    <details key={faq.id} className="cs-faq-accordion">
                                                        <summary className="cs-faq-summary">
                                                            <span>{faq.question}</span>
                                                            <ChevronRight size={18} className="cs-accordion-chevron" />
                                                        </summary>
                                                        <div className="cs-faq-content" dangerouslySetInnerHTML={{ __html: faq.answer }} />
                                                    </details>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </main>
            </div>

            <div className="cs-footer-support">
                <h4 className="cs-footer-title">{t('account.also_help_with', 'We can also help with')}</h4>
                <div className="cs-help-grid">
                    <button className="cs-help-card" onClick={() => handleContactOptionPress('resolution')}>
                        <div className="cs-card-icon"><Tag size={24} /></div>
                        <div className="cs-card-text">
                            <span className="cs-card-title">{t('account.resolution_center', 'Resolution center')}</span>
                            <span className="cs-card-sub">{t('account.disputes_help', 'Need help with disputes?')}</span>
                        </div>
                    </button>

                    <button className="cs-help-card" onClick={() => handleContactOptionPress('contact')}>
                        <div className="cs-card-icon"><HelpCircle size={24} /></div>
                        <div className="cs-card-text">
                            <span className="cs-card-title">{t('account.contact_us', 'Contact Us')}</span>
                            <span className="cs-card-sub">{t('account.questions', 'Do you have questions?')}</span>
                        </div>
                    </button>

                    <button className="cs-help-card" onClick={() => handleContactOptionPress('technical')}>
                        <div className="cs-card-icon"><Settings size={24} /></div>
                        <div className="cs-card-text">
                            <span className="cs-card-title">{t('account.technical_issues', 'Technical issues')}</span>
                            <span className="cs-card-sub">{t('account.any_problems', 'Any problems?')}</span>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CustomerSupport;

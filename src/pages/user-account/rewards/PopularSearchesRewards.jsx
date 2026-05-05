import React from 'react';
import rewardsService from '../../../services/rewardsService';
import './PopularSearchesRewards.css';

const PopularSearchesRewards = ({ onBack }) => {
    const [searches, setSearches] = React.useState([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchSearches = async () => {
            try {
                const res = await rewardsService.getPopularSearches();
                if (res.success) {
                    setSearches(res.data || []);
                }
            } catch (err) {
                console.error('Failed to fetch searches', err);
            } finally {
                setLoading(false);
            }
        };
        fetchSearches();
    }, []);

    return (
        <div className="popular-searches-container">
            <header className="ps-header">
                <button className="back-btn" onClick={onBack}>← Back</button>
                <h1 className="ps-title">Community Trends</h1>
                <p className="ps-subtitle">Discover rewards through trending local searches!</p>
            </header>

            {loading ? (
                <div className="ps-loading">Discovering trends...</div>
            ) : (
                <div className="ps-grid">
                    {searches.length > 0 ? (
                        searches.map((search) => (
                            <div key={search.id} className="ps-card">
                                <div className="ps-tag">Trending</div>
                                <h3 className="ps-query">"{search.search_query}"</h3>
                                <div className="ps-footer">
                                    <span className="ps-count">{search.search_count} neighbors searching</span>
                                    <div className="ps-reward-badge">+5 Credits</div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="no-searches">No trending searches found at the moment.</div>
                    )}
                </div>
            )}

            <div className="ps-info-box">
                <div className="info-icon">💡</div>
                <div className="info-text">
                    <strong>Pro Tip:</strong> Searching for these popular terms or listing items matching these queries earns you bonus lottery credits!
                </div>
            </div>
        </div>
    );
};

export default PopularSearchesRewards;

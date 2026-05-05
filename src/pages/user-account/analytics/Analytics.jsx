import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Award, ArrowUpRight, ArrowDownRight, PieChart } from 'lucide-react';
import userService from '../../../services/userService';
import './Analytics.css';

const Analytics = () => {
    const [metrics, setMetrics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMetrics = async () => {
            try {
                const res = await userService.getUserMetrics();
                if (res.success) {
                    setMetrics(res.data);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchMetrics();
    }, []);

    if (loading) return <div className="loading">Calculating your profits...</div>;

    // Dummy Data for demonstration if actual metrics are empty
    const displayMetrics = {
        selling: {
            monthly: metrics?.selling?.monthly || 1250,
            yearly: metrics?.selling?.yearly || 15400,
            history: (metrics?.selling?.history && metrics.selling.history.length > 0) 
                ? metrics.selling.history 
                : [
                    { month: 'Nov', amount: 1800 },
                    { month: 'Dec', amount: 2400 },
                    { month: 'Jan', amount: 1200 },
                    { month: 'Feb', amount: 2100 },
                    { month: 'Mar', amount: 1600 },
                    { month: 'Apr', amount: 1250 }
                ],
            topItem: metrics?.selling?.topItem || {
                title: 'Vintage Leather Jacket',
                sales_count: 12,
                total_revenue: 1440
            }
        },
        buying: {
            monthly: metrics?.buying?.monthly || 450,
            yearly: metrics?.buying?.yearly || 5200
        }
    };

    const maxHistoryAmount = Math.max(...displayMetrics.selling.history.map(h => parseFloat(h.amount)), 100);

    return (
        <div className="analytics-container">
            <header className="analytics-header">
                <h1>Profit Meters & Analytics</h1>
                <p>Track your sales performance and buying habits.</p>
            </header>

            {/* Top Stat Cards */}
            <div className="stats-grid">
                <div className="stat-card primary">
                    <div className="stat-icon-wrap">
                        <TrendingUp size={24} />
                    </div>
                    <div className="stat-info">
                        <span className="stat-label">Total Selling (Yearly)</span>
                        <h2 className="stat-value">£{parseFloat(displayMetrics.selling.yearly).toLocaleString()}</h2>
                        <div className="stat-diff positive">
                            <ArrowUpRight size={14} />
                            <span>Monthly: £{parseFloat(displayMetrics.selling.monthly).toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                <div className="stat-card secondary">
                    <div className="stat-icon-wrap">
                        <TrendingDown size={24} />
                    </div>
                    <div className="stat-info">
                        <span className="stat-label">Total Spending (Yearly)</span>
                        <h2 className="stat-value">£{parseFloat(displayMetrics.buying.yearly).toLocaleString()}</h2>
                        <div className="stat-diff negative">
                            <ArrowDownRight size={14} />
                            <span>Monthly: £{parseFloat(displayMetrics.buying.monthly).toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                <div className="stat-card accent">
                    <div className="stat-icon-wrap">
                        <DollarSign size={24} />
                    </div>
                    <div className="stat-info">
                        <span className="stat-label">Estimated Profit</span>
                        <h2 className="stat-value">£{(displayMetrics.selling.yearly - displayMetrics.buying.yearly).toLocaleString()}</h2>
                        <span className="stat-hint">Based on sales vs spend</span>
                    </div>
                </div>
            </div>

            {/* Sales Chart Section */}
            <div className="analytics-row">
                <div className="chart-card">
                    <div className="card-header">
                        <h3>Sales History (Last 6 Months)</h3>
                        <PieChart size={18} color="#6b7280" />
                    </div>
                    <div className="chart-content">
                        <div className="chart-bars">
                            {displayMetrics.selling.history.map((item, idx) => (
                                <div key={idx} className="bar-item">
                                    <div className="bar-wrapper">
                                        <div 
                                            className="bar" 
                                            style={{ height: `${(parseFloat(item.amount) / maxHistoryAmount) * 100}%` }}
                                        >
                                            <div className="bar-tooltip">£{parseFloat(item.amount).toLocaleString()}</div>
                                        </div>
                                    </div>
                                    <span className="bar-label">{item.month}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="top-item-card">
                    <div className="card-header">
                        <h3>Top Selling Product</h3>
                        <Award size={18} color="#f59e0b" />
                    </div>
                    <div className="top-item-content">
                        <div className="top-item-badge">BEST SELLER</div>
                        <h4>{displayMetrics.selling.topItem.title}</h4>
                        <div className="top-item-stats">
                            <div className="ti-stat">
                                <span>Sales</span>
                                <strong>{displayMetrics.selling.topItem.sales_count}</strong>
                            </div>
                            <div className="ti-stat">
                                <span>Revenue</span>
                                <strong>£{parseFloat(displayMetrics.selling.topItem.total_revenue).toLocaleString()}</strong>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Analytics;

import React, { useState, useEffect } from 'react';
import { Calendar, Loader2, Tag, User, Clock } from 'lucide-react';
import api from '../../../services/api';
import './PickUps.css';

const API_URL = import.meta.env.VITE_API_URL || '';

const getImageUrl = (images) => {
    try {
        const parsed = typeof images === 'string' ? JSON.parse(images) : images;
        if (Array.isArray(parsed) && parsed.length > 0) {
            const first = parsed[0];
            const url = typeof first === 'object' ? (first.url || first.uri || first.path) : first;
            if (url && url.startsWith('http')) return url;
            if (url) return `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
        }
    } catch {}
    return null;
};

const STATUS_COLORS = {
    scheduled: '#3b82f6',
    completed: '#16a34a',
    cancelled: '#ef4444',
    rescheduled: '#f59e0b',
};

const PickUps = () => {
    const [pickups, setPickups] = useState([]);
    const [activeTab, setActiveTab] = useState('buying');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPickups = async () => {
            setLoading(true);
            try {
                const res = await api.get('/pickups', { params: { role: activeTab } });
                if (res.data?.success) setPickups(res.data.data || []);
            } catch (e) {
                console.error('Failed to load pickups', e);
            } finally {
                setLoading(false);
            }
        };
        fetchPickups();
    }, [activeTab]);

    return (
        <div className="pu-container">
            <h3 className="pu-heading">Pick Ups</h3>

            <div className="pu-tabs">
                <button className={`pu-tab ${activeTab === 'buying' ? 'active' : ''}`} onClick={() => setActiveTab('buying')}>Buying</button>
                <button className={`pu-tab ${activeTab === 'selling' ? 'active' : ''}`} onClick={() => setActiveTab('selling')}>Selling</button>
            </div>

            {loading ? (
                <div className="pu-loading"><Loader2 size={28} className="spin" /></div>
            ) : pickups.length === 0 ? (
                <div className="pu-empty">
                    <Calendar size={56} color="#d1d5db" strokeWidth={1} />
                    <p>No pick-ups scheduled.</p>
                </div>
            ) : (
                <div className="pu-list">
                    {pickups.map(pickup => {
                        const imgUrl = getImageUrl(pickup.advertisement?.images);
                        const statusColor = STATUS_COLORS[pickup.status] || '#6b7280';
                        return (
                            <div key={pickup.id} className="pu-item">
                                {imgUrl ? (
                                    <img src={imgUrl} alt={pickup.advertisement?.title} className="pu-img" />
                                ) : (
                                    <div className="pu-img-placeholder"><Tag size={24} color="#d1d5db" /></div>
                                )}
                                <div className="pu-info">
                                    <p className="pu-title">{pickup.advertisement?.title || 'Item'}</p>
                                    <p className="pu-party">
                                        <User size={13} /> {activeTab === 'buying' ? pickup.seller_name || 'Seller' : pickup.buyer_name || 'Buyer'}
                                    </p>
                                    {pickup.scheduled_date && (
                                        <p className="pu-date">
                                            <Clock size={13} /> {new Date(pickup.scheduled_date).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
                                        </p>
                                    )}
                                </div>
                                <span className="pu-status-badge" style={{ color: statusColor, borderColor: statusColor }}>
                                    {pickup.status || 'Scheduled'}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default PickUps;

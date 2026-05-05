import React, { useState, useEffect } from 'react';
import { Calendar, Users, Heart, CheckCircle, Video } from 'lucide-react';
import eventService from '../../services/eventService';
import './SocialClubs.css';

const SocialClubs = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const res = await eventService.getAllEvents();
                if (res.success) {
                    setEvents(res.data.events);
                }
            } catch (e) {
                console.error(e);
                // Mocking some data for demonstration
                setEvents([
                    { id: 1, title: 'Tupperware Party', image: 'https://images.unsplash.com/photo-1584263347416-85a696b4eda7?auto=format&fit=crop&w=400&q=80', status: 'upcoming', date: '2026-05-10 19:00:00', duration: 60 },
                    { id: 2, title: 'Bake Sale', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=400&q=80', status: 'ongoing', date: '2026-05-12 19:00:00', duration: 60 },
                    { id: 3, title: 'Plant Swap', image: 'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=400&q=80', status: 'upcoming', date: '2026-05-15 19:00:00', duration: 60 },
                    { id: 4, title: 'Vintage Market', image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=400&q=80', status: 'upcoming', date: '2026-05-20 10:00:00', duration: 120 },
                    { id: 5, title: 'Tech Workshop', image: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=400&q=80', status: 'ongoing', date: '2026-05-22 14:00:00', duration: 90 }
                ]);
            } finally {
                setLoading(false);
            }
        };
        fetchEvents();
    }, []);

    const handleFollow = async (id) => {
        try {
            await eventService.followEvent(id);
            // Update local state
        } catch (e) { console.error(e); }
    };

    const handleSubscribe = async (id) => {
        try {
            await eventService.subscribeEvent(id);
            // Update local state
        } catch (e) { console.error(e); }
    };

    if (loading) return <div className="loading">Loading Social Clubs...</div>;

    return (
        <div className="social-clubs-container container">
            <header className="clubs-header">
                <h1>Social Clubs & Events</h1>
                <p>Join exclusive events organized by the community.</p>
            </header>

            <div className="events-grid">
                {events.map(event => (
                    <div key={event.id} className="event-card">
                        <div className="event-image-wrapper">
                            <img src={event.image} alt={event.title} className="event-image" />
                            <div className="event-overlay-title">
                                <h3>Event: {event.title}</h3>
                            </div>
                            {event.status === 'ongoing' && (
                                <div className="event-live-badge">LIVE NOW</div>
                            )}
                        </div>
                        
                        <div className="event-details">
                            <div className="event-info-row">
                                <Calendar size={14} />
                                <span>{new Date(event.date).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <div className="event-info-row">
                                <Users size={14} />
                                <span>{event.duration} minutes only</span>
                            </div>
                        </div>

                        <div className="event-card-actions">
                            {event.status === 'ongoing' ? (
                                <button className="btn-join-live" onClick={() => navigate(`/event-room/${event.id}`)}>
                                    <Video size={16} />
                                    <span>Join Now</span>
                                </button>
                            ) : (
                                <button className="btn-subscribe" onClick={() => handleSubscribe(event.id)}>
                                    <CheckCircle size={16} />
                                    <span>Subscribe</span>
                                </button>
                            )}
                            <button className="btn-follow" onClick={() => handleFollow(event.id)}>
                                <Heart size={16} />
                                <span>Follow</span>
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SocialClubs;

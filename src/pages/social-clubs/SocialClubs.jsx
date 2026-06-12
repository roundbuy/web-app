import React, { useState, useEffect } from 'react';
import { Calendar, Users, Heart, CheckCircle, Video, Info } from 'lucide-react';
import eventService from '../../services/eventService';
import { useNavigate } from 'react-router-dom';
import SEOSchema from '../../components/common/SEOSchema';
import './SocialClubs.css';

const SocialClubs = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, upcoming, live, finished
    const navigate = useNavigate();

    const fetchEvents = async () => {
        setLoading(true);
        try {
            const res = await eventService.getAllEvents(filter);
            if (res.success) {
                setEvents(res.data.events);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
    }, [filter]);

    const handleFollowToggle = async (id, isFollowed) => {
        try {
            if (isFollowed) {
                await eventService.unfollowEvent(id);
            } else {
                await eventService.followEvent(id);
            }
            setEvents(prev => prev.map(e => e.id === id ? { ...e, is_followed: !isFollowed, follower_count: isFollowed ? Math.max(0, e.follower_count - 1) : e.follower_count + 1 } : e));
        } catch (e) { console.error(e); }
    };

    const handleSubscribeToggle = async (id, isSubscribed) => {
        try {
            if (isSubscribed) {
                await eventService.unsubscribeEvent(id);
            } else {
                await eventService.subscribeEvent(id);
            }
            setEvents(prev => prev.map(e => e.id === id ? { ...e, is_subscribed: !isSubscribed, subscriber_count: isSubscribed ? Math.max(0, e.subscriber_count - 1) : e.subscriber_count + 1 } : e));
        } catch (e) { console.error(e); }
    };

    const handleJoinLive = async (id) => {
        try {
            const res = await eventService.joinLiveRoom(id);
            if (res.success) {
                navigate(`/event-room/${id}`);
            }
        } catch (error) {
            alert(error.response?.data?.message || 'Error joining live room');
        }
    };

    return (
        <div className="social-clubs-container container">
            <SEOSchema 
                type="General" 
                data={{ 
                    title: "Social Clubs & Live Streaming Events", 
                    description: "Connect with buyers and sellers in local community groups and attend live streaming events on RoundBuy." 
                }} 
            />
            <header className="clubs-header">
                <h1>Social Clubs & Events</h1>
                <p>Join exclusive events organized by the community.</p>
                <div className="events-filters">
                    <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
                    <button className={filter === 'upcoming' ? 'active' : ''} onClick={() => setFilter('upcoming')}>Upcoming</button>
                    <button className={filter === 'live' ? 'active' : ''} onClick={() => setFilter('live')}>Live Now</button>
                    <button className={filter === 'finished' ? 'active' : ''} onClick={() => setFilter('finished')}>Past</button>
                </div>
            </header>

            {loading ? (
                <div className="events-grid">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="event-card skeleton">
                            <div className="skeleton-img"></div>
                            <div className="skeleton-text"></div>
                            <div className="skeleton-text short"></div>
                        </div>
                    ))}
                </div>
            ) : events.length === 0 ? (
                <div className="no-events">
                    <Info size={48} color="#bdc3c7" />
                    <h2>No events found</h2>
                    <p>There are no {filter !== 'all' ? filter : ''} events available at the moment.</p>
                </div>
            ) : (
                <div className="events-grid">
                    {events.map(event => (
                        <div key={event.id} className={`event-card ${event.status}`}>
                            <div className="event-image-wrapper">
                                <img src={event.thumbnail_url || 'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=400&q=80'} alt={event.title} className="event-image" />
                                <div className="event-overlay-title">
                                    <h3>{event.title}</h3>
                                    {event.heading && <span>{event.heading}</span>}
                                </div>
                                <div className="event-status-badge">
                                    {event.status === 'live' ? (
                                        <span className="badge live"><span className="pulse"></span> LIVE NOW</span>
                                    ) : event.status === 'upcoming' ? (
                                        <span className="badge upcoming">UPCOMING</span>
                                    ) : (
                                        <span className="badge finished">ENDED</span>
                                    )}
                                </div>
                            </div>
                            
                            <div className="event-details">
                                <div className="event-info-row">
                                    <Calendar size={14} />
                                    <span>{new Date(event.start_time).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                                <div className="event-info-row">
                                    <Users size={14} />
                                    <span>{event.subscriber_count} Subscribed • {event.live_participant_count} Live</span>
                                </div>
                            </div>

                            <div className="event-card-actions">
                                {event.status === 'live' ? (
                                    <button className="btn-join-live" onClick={() => handleJoinLive(event.id)}>
                                        <Video size={16} />
                                        <span>Join Room</span>
                                    </button>
                                ) : event.status === 'upcoming' ? (
                                    <button className={`btn-subscribe ${event.is_subscribed ? 'subscribed' : ''}`} onClick={() => handleSubscribeToggle(event.id, event.is_subscribed)}>
                                        <CheckCircle size={16} />
                                        <span>{event.is_subscribed ? 'Subscribed' : 'Subscribe'}</span>
                                    </button>
                                ) : (
                                    <button className="btn-subscribe disabled" disabled>
                                        <span>Event Ended</span>
                                    </button>
                                )}
                                
                                <button className={`btn-follow-icon ${event.is_followed ? 'followed' : ''}`} onClick={() => handleFollowToggle(event.id, event.is_followed)}>
                                    <Heart size={20} fill={event.is_followed ? "#e74c3c" : "transparent"} color={event.is_followed ? "#e74c3c" : "#7f8c8d"} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SocialClubs;

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, Users, Video, MessageSquare, ChevronLeft, Heart, Share2 } from 'lucide-react';
import './EventRoom.css';

const EventRoom = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [messages, setMessages] = useState([
        { id: 1, user: 'Sarah', text: 'Love this event!', time: '19:05' },
        { id: 2, user: 'Mike', text: 'Is this starting soon?', time: '19:06' },
        { id: 3, user: 'Host', text: 'Welcome everyone! We start in 2 minutes.', time: '19:10', isHost: true }
    ]);
    const [newMessage, setNewMessage] = useState('');
    const chatEndRef = useRef(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const msg = {
            id: Date.now(),
            user: 'You',
            text: newMessage,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages([...messages, msg]);
        setNewMessage('');
    };

    return (
        <div className="event-room-wrapper">
            <div className="event-room-container">
                
                {/* Header */}
                <header className="room-header">
                    <button className="room-back-btn" onClick={() => navigate('/social-clubs')}>
                        <ChevronLeft size={20} />
                        <span>Leave Room</span>
                    </button>
                    <div className="room-title">
                        <h2>Tupperware Live Event</h2>
                        <div className="room-stats">
                            <Users size={14} />
                            <span>1.2k watching</span>
                        </div>
                    </div>
                    <div className="room-actions">
                        <button className="icon-action-btn"><Heart size={20} /></button>
                        <button className="icon-action-btn"><Share2 size={20} /></button>
                    </div>
                </header>

                {/* Video Section */}
                <div className="event-video-section">
                    <div className="video-player-placeholder">
                        <Video size={64} color="rgba(255,255,255,0.2)" />
                        <div className="live-overlay">LIVE</div>
                        <img src="https://images.unsplash.com/photo-1584263347416-85a696b4eda7?auto=format&fit=crop&w=800&q=80" alt="Live stream" className="video-thumb" />
                    </div>
                </div>

                {/* Chat Section */}
                <div className="event-chat-section">
                    <div className="chat-header">
                        <MessageSquare size={18} />
                        <span>Live Chat</span>
                    </div>
                    
                    <div className="chat-messages-area">
                        {messages.map(msg => (
                            <div key={msg.id} className={`chat-bubble ${msg.isHost ? 'host' : ''}`}>
                                <div className="chat-user-line">
                                    <span className="chat-user">{msg.user}</span>
                                    <span className="chat-time">{msg.time}</span>
                                </div>
                                <div className="chat-text">{msg.text}</div>
                            </div>
                        ))}
                        <div ref={chatEndRef} />
                    </div>

                    <form className="chat-input-wrapper" onSubmit={handleSendMessage}>
                        <input 
                            type="text" 
                            placeholder="Type a message..." 
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                        />
                        <button type="submit" className="chat-send-btn">
                            <Send size={20} />
                        </button>
                    </form>
                </div>

            </div>
        </div>
    );
};

export default EventRoom;

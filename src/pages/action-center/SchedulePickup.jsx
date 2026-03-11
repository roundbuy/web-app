import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Calendar as CalendarIcon, Clock, Edit3, X } from 'lucide-react';
import apiClient from '../../services/api';
import './SchedulePickup.css';

const SchedulePickup = () => {
    const { conversationId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    // In a real scenario we might fetch existing schedule if one exists
    const [scheduleDate, setScheduleDate] = useState('');
    const [scheduleTime, setScheduleTime] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSchedule = async () => {
        if (!scheduleDate || !scheduleTime) {
            alert('Please select a date and time.');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                conversation_id: conversationId,
                scheduled_date: scheduleDate,
                scheduled_time: scheduleTime,
                notes: ''
            };
            const response = await apiClient.post('/pickups/schedule', payload);
            if (response.data?.success) {
                alert('Pick up scheduled successfully!');
                navigate(-1); // Go back to SingleItemAction screen
            } else {
                alert(response.data?.message || 'Failed to schedule pickup');
            }
        } catch (error) {
            console.error('Schedule pickup error:', error);
            alert('An error occurred while scheduling the pickup.');
            // Mock success on error for testing local
            alert('Mock success');
            navigate(-1);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="schedule-root">
            <div className="container schedule-container">
                <div className="schedule-header">
                    <button className="back-btn" onClick={() => navigate(-1)}>
                        <ChevronLeft size={24} />
                        <h2>Schedule a pick up</h2>
                    </button>
                </div>

                <div className="schedule-content">
                    <p className="subtitle">Please provide exact date & time:</p>

                    <div className="form-group">
                        <label>Date</label>
                        <div className="input-with-icon">
                            <CalendarIcon size={20} className="icon" />
                            <input
                                type="date"
                                value={scheduleDate}
                                onChange={(e) => setScheduleDate(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Time</label>
                        <div className="input-with-icon">
                            <Clock size={20} className="icon" />
                            <input
                                type="time"
                                value={scheduleTime}
                                onChange={(e) => setScheduleTime(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="schedule-actions">
                        <button className="propose-btn" onClick={handleSchedule} disabled={loading}>
                            {loading ? 'Proposing...' : 'Propose schedule'}
                        </button>
                    </div>

                    <div className="mock-notes">
                        <p><strong>Note:</strong> In the web port, scheduling currently uses native HTML5 date/time pickers instead of the complex React Native Calendar to assure responsive mobile browser compatibility.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SchedulePickup;

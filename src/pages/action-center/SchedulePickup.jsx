import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, User } from 'lucide-react';
import apiClient from '../../services/api';
import './SchedulePickup.css';

const SchedulePickup = () => {
    const { conversationId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    // From routing state (fallback if empty)
    const {
        advertisementId,
        offerId,
        role,
        otherUserName,
        offerAmount,
        itemImage,
        title
    } = location.state || {};

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    
    // Schedule Data
    const [pickupId, setPickupId] = useState(null);
    const [activePickup, setActivePickup] = useState(null);
    const [scheduleStatus, setScheduleStatus] = useState('propose'); // 'propose', 'confirmed'

    // Form State
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(null); // Date Object
    const [timeInput, setTimeInput] = useState('9:00');
    const [amPm, setAmPm] = useState('am');
    const [questions, setQuestions] = useState('');

    useEffect(() => {
        if (!advertisementId) {
            setLoading(false);
            return;
        }

        const fetchExistingPickup = async () => {
            try {
                setLoading(true);
                const response = await apiClient.get(`/pickups?advertisement_id=${advertisementId}`);
                if (response.data?.success && response.data?.pickups && response.data.pickups.length > 0) {
                    const active = response.data.pickups.find(p => p.status !== 'cancelled');
                    if (active) {
                        setActivePickup(active);
                        setPickupId(active.id);
                        setScheduleStatus('confirmed');

                        if (active.scheduled_date) {
                            try {
                                const d = new Date(active.scheduled_date);
                                // Set month and selected date
                                setCurrentMonth(new Date(d.getFullYear(), d.getMonth(), 1));
                                setSelectedDate(d);
                            } catch (e) {
                                console.error('Date parsing error', e);
                            }
                        }

                        if (active.scheduled_time) {
                            const [hours, minutes] = active.scheduled_time.split(':');
                            let h = parseInt(hours, 10);
                            const isPm = h >= 12;
                            setAmPm(isPm ? 'pm' : 'am');
                            h = h > 12 ? h - 12 : (h === 0 ? 12 : h);
                            setTimeInput(`${h}:${minutes}`);
                        }

                        if (active.description) {
                            setQuestions(active.description);
                        }
                    }
                }
            } catch (error) {
                console.error('Error fetching pickup:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchExistingPickup();
    }, [advertisementId]);

    // Calendar Generation Logic
    const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay(); // 0 is Sunday, 1 is Monday

    const renderCalendarGrid = () => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();

        const daysInMonth = getDaysInMonth(year, month);
        let firstDayIndex = getFirstDayOfMonth(year, month) - 1; // Adjust so Monday goes first
        if (firstDayIndex === -1) firstDayIndex = 6; // Sunday wraps to end

        const days = [];
        
        // Blank spots
        for (let i = 0; i < firstDayIndex; i++) {
            days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
        }

        // Real Days
        for (let day = 1; day <= daysInMonth; day++) {
            const dateObj = new Date(year, month, day);
            const isSelected = selectedDate && 
                               selectedDate.getDate() === day && 
                               selectedDate.getMonth() === month && 
                               selectedDate.getFullYear() === year;

            days.push(
                <div 
                    key={`day-${day}`} 
                    className={`calendar-day ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedDate(dateObj)}
                >
                    <span className="day-number">{day}</span>
                </div>
            );
        }

        return days;
    };

    const nextMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
    };

    const prevMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
    };

    const formatDbTime = () => {
        const [hourStr, minStr] = timeInput.split(':');
        let hour = parseInt(hourStr || '9', 10);
        const min = minStr || '00';

        if (amPm === 'pm' && hour < 12) hour += 12;
        if (amPm === 'am' && hour === 12) hour = 0;

        return `${hour.toString().padStart(2, '0')}:${min.padStart(2, '0')}:00`;
    };

    const handleProposeSchedule = async () => {
        if (!selectedDate || !timeInput) {
            alert('Please select a date and enter a valid time.');
            return;
        }

        try {
            setSubmitting(true);
            
            // Format to YYYY-MM-DD
            const tzOffset = selectedDate.getTimezoneOffset() * 60000;
            const localISOTime = (new Date(selectedDate.getTime() - tzOffset)).toISOString().split('T')[0];

            if (scheduleStatus === 'confirmed' && pickupId) {
                // Reschedule Flow
                const response = await apiClient.put(`/pickups/${pickupId}/reschedule`, {
                    scheduled_date: localISOTime,
                    scheduled_time: formatDbTime(),
                    description: questions
                });

                if (response.data?.success) {
                    alert('Schedule updated successfully!');
                    navigate(-1);
                }
            } else {
                // Propose Flow
                const response = await apiClient.post('/pickups/schedule', {
                    advertisement_id: advertisementId,
                    offer_id: offerId || 1,
                    scheduled_date: localISOTime,
                    scheduled_time: formatDbTime(),
                    description: questions
                });

                if (response.data?.success) {
                    alert('Pick up proposed successfully!');
                    navigate(-1);
                }
            }
        } catch (error) {
            console.error('Schedule pickup error:', error.response?.data || error);
            alert(error.response?.data?.message || 'Failed to schedule pickup.');
        } finally {
            setSubmitting(false);
        }
    };

    // Helper for Full Image URL
    const getFullImageUrl = (imagePath) => {
        if (!imagePath) return null;
        if (imagePath.startsWith('http')) return imagePath;
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        return `${apiUrl}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
    };

    return (
        <div className="schedule-root">
            <div className="container schedule-container">
                <div className="schedule-header">
                    <button className="back-btn" onClick={() => navigate(-1)}>
                        <ChevronLeft size={24} />
                        <h2>Schedule a Pick Up</h2>
                    </button>
                </div>

                {loading ? (
                    <div className="loading-state">Loading Schedule Data...</div>
                ) : (
                    <div className="schedule-content">
                        
                        {/* Custom Calendar Card */}
                        <div className="calendar-card">
                            <div className="calendar-header-row">
                                <button className="month-nav-btn" onClick={prevMonth}><ChevronLeft size={16}/></button>
                                <h3 className="month-title">
                                    {currentMonth.toLocaleString('default', { month: 'long' })} {currentMonth.getFullYear()}
                                </h3>
                                <button className="month-nav-btn" onClick={nextMonth}><ChevronRight size={16}/></button>
                            </div>

                            <div className="calendar-days-header">
                                <span>M</span>
                                <span>T</span>
                                <span>W</span>
                                <span>T</span>
                                <span>F</span>
                                <span>S</span>
                                <span>S</span>
                            </div>

                            <div className="calendar-grid">
                                {renderCalendarGrid()}
                            </div>
                        </div>

                        {/* Inline Time Box */}
                        <div className="time-select-row">
                            <span className="time-label">Time</span>
                            <input 
                                type="text" 
                                className="time-input" 
                                value={timeInput} 
                                onChange={(e) => setTimeInput(e.target.value)} 
                                maxLength={5}
                            />
                            <div className="am-pm-toggle">
                                <button className={`toggle-btn ${amPm === 'am' ? 'active' : ''}`} onClick={() => setAmPm('am')}>am</button>
                                <button className={`toggle-btn ${amPm === 'pm' ? 'active' : ''}`} onClick={() => setAmPm('pm')}>pm</button>
                            </div>
                        </div>

                        {/* Questions Box */}
                        <div className="questions-section">
                            <label className="questions-label">Questions</label>
                            <textarea 
                                className="questions-box"
                                placeholder="Write questions or concerns here! For your safety, don't share any personal data!"
                                value={questions}
                                onChange={(e) => setQuestions(e.target.value)}
                            ></textarea>
                        </div>

                        {/* Summary Widget */}
                        <div className="summary-widget">
                            <div className="summary-left">
                                {itemImage ? (
                                     <img src={getFullImageUrl(itemImage)} alt="Item" className="summary-thumb" />
                                ) : (
                                     <div className="summary-thumb-placeholder"></div>
                                )}
                            </div>
                            <div className="summary-right">
                                <p className="summary-title">Pick Up for {title || 'the Item'} from {role === 'buying' ? 'Seller' : 'Buyer'}:</p>
                                <div className="summary-user-row">
                                    <div className="summary-avatar-circle">
                                        <User size={12} color="#000" />
                                    </div>
                                    <span className="summary-username">{otherUserName || 'User'}</span>
                                </div>
                                <div className="summary-date-row">
                                    <CalendarIcon size={14} color="#000" />
                                    <span className="summary-date-text">
                                        {selectedDate ? `${selectedDate.getDate()} ${selectedDate.toLocaleString('default', { month: 'long' })} - ${timeInput} ${amPm}` : 'Pending Date'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="schedule-actions-wrapper">
                            <button 
                                className="btn-schedule-submit" 
                                disabled={submitting} 
                                onClick={handleProposeSchedule}
                            >
                                {submitting ? 'Processing...' : (scheduleStatus === 'confirmed' ? 'Reschedule date' : 'Schedule a date')}
                            </button>
                            <a href="#" className="guidelines-link">Our Location & Safety Disclaimers</a>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SchedulePickup;

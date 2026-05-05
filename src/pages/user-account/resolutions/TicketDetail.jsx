import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { 
    ChevronLeft, Clock, CheckCircle, XCircle, TrendingUp, 
    MessageSquare, Shield, HelpCircle, AlertCircle
} from 'lucide-react';
import supportService from '../../../services/supportService';
import './TicketDetail.css';

const TicketDetail = () => {
    const { t } = useTranslation();
    const { id: ticketId } = useParams();
    const navigate = useNavigate();

    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTicket();
    }, [ticketId]);

    const loadTicket = async () => {
        try {
            setLoading(true);
            const response = await supportService.getSupportTicketById(ticketId);
            if (response.success || response.data) {
                setTicket(response.data || response);
            }
        } catch (error) {
            console.error('Error loading ticket:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            open: '#f59e0b',
            in_progress: '#3b82f6',
            resolved: '#10b981',
            closed: '#6b7280',
        };
        return colors[status] || '#6b7280';
    };

    const getPriorityColor = (priority) => {
        const colors = {
            low: '#10b981',
            medium: '#f59e0b',
            high: '#f97316',
            urgent: '#ef4444',
        };
        return colors[priority] || '#6b7280';
    };

    const getStatusIcon = (status) => {
        const icons = {
            open: <Clock size={32} color="#FFF" />,
            in_progress: <TrendingUp size={32} color="#FFF" />,
            resolved: <CheckCircle size={32} color="#FFF" />,
            closed: <XCircle size={32} color="#FFF" />,
        };
        return icons[status] || <HelpCircle size={32} color="#FFF" />;
    };

    if (loading) {
        return <div className="ma-loading-state"><div className="ma-spinner"></div></div>;
    }

    if (!ticket) {
        return (
            <div className="ticket-error">
                <AlertCircle size={48} color="#ef4444" />
                <h3>{t('Ticket not found')}</h3>
                <button onClick={() => navigate(-1)}>{t('Go Back')}</button>
            </div>
        );
    }

    return (
        <div className="ticket-detail-page">
            <div className="ticket-header">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                </button>
                <h3>{t('Ticket Details')}</h3>
                <div className="header-spacer" />
            </div>

            <div className="ticket-content">
                {/* Status Hero */}
                <div 
                    className="status-hero" 
                    style={{ backgroundColor: getStatusColor(ticket.status) }}
                >
                    <div className="hero-icon">
                        {getStatusIcon(ticket.status)}
                    </div>
                    <div className="hero-text">
                        <h2 className="status-title">
                            {supportService.formatTicketStatus(ticket.status)}
                        </h2>
                        <span className="ticket-num">Ticket #{ticket.ticket_number}</span>
                    </div>
                </div>

                <div className="ticket-sections">
                    {/* Ticket Info */}
                    <div className="ticket-section">
                        <h4 className="section-title">{t('Ticket Information')}</h4>
                        <div className="info-card">
                            <div className="info-item">
                                <span className="label">{t('Category')}:</span>
                                <span className="value">{ticket.category_name}</span>
                            </div>
                            <div className="info-item">
                                <span className="label">{t('Priority')}:</span>
                                <span className="value priority" style={{ color: getPriorityColor(ticket.priority) }}>
                                    {ticket.priority?.toUpperCase()}
                                </span>
                            </div>
                            <div className="info-item">
                                <span className="label">{t('Created')}:</span>
                                <span className="value">{new Date(ticket.created_at).toLocaleString()}</span>
                            </div>
                            {ticket.updated_at !== ticket.created_at && (
                                <div className="info-item">
                                    <span className="label">{t('Last Updated')}:</span>
                                    <span className="value">{new Date(ticket.updated_at).toLocaleString()}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Subject */}
                    <div className="ticket-section">
                        <h4 className="section-title">{t('Subject')}</h4>
                        <div className="info-card">
                            <p className="subject-text">{ticket.subject}</p>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="ticket-section">
                        <h4 className="section-title">{t('Description')}</h4>
                        <div className="info-card">
                            <p className="description-text">{ticket.description}</p>
                        </div>
                    </div>

                    {/* Admin Response */}
                    {ticket.admin_response && (
                        <div className="ticket-section">
                            <h4 className="section-title">{t('Support Response')}</h4>
                            <div className="info-card response-card">
                                <div className="response-header">
                                    <Shield size={20} color="#3b82f6" />
                                    <span className="response-title">{t('Support Team')}</span>
                                </div>
                                <p className="description-text">{ticket.admin_response}</p>
                                <span className="response-date">
                                    {new Date(ticket.response_date).toLocaleString()}
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Resolution */}
                    {ticket.status === 'resolved' && ticket.resolution && (
                        <div className="ticket-section">
                            <h4 className="section-title">{t('Resolution')}</h4>
                            <div className="info-card resolved-card">
                                <div className="resolved-header">
                                    <CheckCircle size={24} color="#10b981" />
                                    <span className="resolved-title">{t('Ticket Resolved')}</span>
                                </div>
                                <p className="description-text">{ticket.resolution}</p>
                                <span className="resolved-date">
                                    {t('Resolved on')} {new Date(ticket.resolved_at).toLocaleString()}
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Messages Banner */}
                    <div className="messages-banner" onClick={() => navigate(`/settings/resolutions/ticket/${ticketId}/messages`)}>
                        <MessageSquare size={20} color="#3b82f6" />
                        <div className="banner-content">
                            <span className="messages-count">
                                {ticket.message_count || 0} {t('messages')}
                            </span>
                            {ticket.unread_messages > 0 && (
                                <span className="unread-badge">{ticket.unread_messages} {t('new')}</span>
                            )}
                        </div>
                    </div>

                    {/* Status Banners */}
                    {['open', 'in_progress'].includes(ticket.status) && (
                        <button 
                            className="view-messages-btn"
                            onClick={() => navigate(`/settings/resolutions/ticket/${ticketId}/messages`)}
                        >
                            <MessageSquare size={20} />
                            <span>{t('View Messages')}</span>
                        </button>
                    )}

                    {ticket.status === 'resolved' && (
                        <div className="resolved-banner">
                            <CheckCircle size={24} color="#10b981" />
                            <span>{t('This ticket has been resolved')}</span>
                        </div>
                    )}

                    {ticket.status === 'closed' && (
                        <div className="closed-banner">
                            <XCircle size={24} color="#6b7280" />
                            <span>{t('This ticket is closed')}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TicketDetail;

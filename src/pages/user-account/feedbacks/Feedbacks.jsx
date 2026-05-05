import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../../context/TranslationContext';
import { ChevronRight, MessageSquare, Star, Clock } from 'lucide-react';
import './Feedbacks.css';

const Feedbacks = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const menuItems = [
        {
            id: 'my',
            title: t('My Feedbacks'),
            icon: MessageSquare,
            color: '#4f46e5'
        },
        {
            id: 'give',
            title: t('Give Feedback'),
            icon: Star,
            color: '#f59e0b'
        },
        {
            id: 'status',
            title: t('Feedback Status'),
            icon: Clock,
            color: '#6b7280'
        }
    ];

    return (
        <div className="feedbacks-menu-page">
            <p className="fb-menu-intro">
                {t('Manage your feedback ecosystem. View your ratings, review recent deals, and track your sent feedback status.')}
            </p>
            
            <div className="fb-menu-list">
                {menuItems.map(item => {
                    const Icon = item.icon;
                    return (
                        <button 
                            key={item.id} 
                            className="fb-menu-item"
                            onClick={() => navigate(`/settings/feedbacks/${item.id}`)}
                        >
                            <div className="fb-menu-item-left">
                                <div className="fb-menu-icon" style={{ backgroundColor: `${item.color}15`, color: item.color }}>
                                    <Icon size={24} />
                                </div>
                                <span className="fb-menu-title">{item.title}</span>
                            </div>
                            <ChevronRight size={20} color="#9ca3af" />
                        </button>
                    );
                })}
            </div>

            <div className="fb-menu-footer">
                <p>© 2020-2026 RoundBuy Inc ®</p>
            </div>
        </div>
    );
};

export default Feedbacks;


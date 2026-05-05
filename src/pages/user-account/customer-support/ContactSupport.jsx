import React, { useState } from 'react';
import { useTranslation } from '../../../context/TranslationContext';
import { ChevronLeft, Info, Loader2, CheckCircle } from 'lucide-react';
import './ContactSupport.css';

const ContactSupport = ({ onBack, initialTopic = 'Technical support' }) => {
    const { t } = useTranslation();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        topic: initialTopic,
        description: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const topics = [
        'Technical support',
        'Account issues',
        'Payment problems',
        'Report content',
        'General inquiry',
        'Other',
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        // Simulate API call
        setTimeout(() => {
            setIsSubmitting(false);
            setIsSuccess(true);
        }, 1500);
    };

    if (isSuccess) {
        return (
            <div className="contact-success">
                <CheckCircle size={64} color="#10b981" />
                <h2>{t('contact.success_title', 'Thank you!')}</h2>
                <p>{t('contact.success_msg', 'Your request has been submitted. Our support team will get back to you soon.')}</p>
                <button className="btn-primary" onClick={onBack}>{t('common.back', 'Back to Support')}</button>
            </div>
        );
    }

    return (
        <div className="contact-support-container">
            <button className="back-btn" onClick={onBack}>
                <ChevronLeft size={20} />
                <span>{t('common.back', 'Back')}</span>
            </button>

            <div className="contact-header">
                <h2>{t('contact.title', 'Contact us')}</h2>
                <div className="info-box">
                    <p>{t('contact.intro', 'If you would like to contact us for help, suggestions or enquiries, please be in touch through this form.')}</p>
                    <Info size={20} color="#6b7280" />
                </div>
            </div>

            <form className="contact-form" onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>{t('contact.name', 'Your Name')}</label>
                    <input 
                        type="text" 
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder={t('contact.enter_name', 'Enter your name')}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>{t('contact.email', 'Email address')}</label>
                    <input 
                        type="email" 
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder={t('contact.enter_email', 'Enter your email')}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>{t('contact.topic', 'Choose topic:')}</label>
                    <select name="topic" value={formData.topic} onChange={handleChange}>
                        {topics.map(topic => (
                            <option key={topic} value={topic}>{topic}</option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label>{t('contact.description', 'Description')}</label>
                    <textarea 
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder={t('contact.placeholder', 'Please write your enquiries here!')}
                        rows="6"
                        required
                    ></textarea>
                </div>

                <button type="submit" className="btn-submit" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="spinner" size={20} /> : t('contact.submit', 'Report to Support')}
                </button>
            </form>
        </div>
    );
};

export default ContactSupport;

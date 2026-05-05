import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../context/TranslationContext';
import './SuggestionsFooter.css';

const SuggestionsFooter = ({ sourceRoute }) => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    const handlePress = () => {
        // In web, we can navigate to the contact support with "Suggestion" as a topic
        // or a dedicated feedback page if it exists.
        navigate('/account/support', { state: { initialTopic: 'General inquiry', source: sourceRoute } });
    };

    return (
        <div className="suggestions-footer">
            <div className="suggestion-text-container">
                <h5 className="suggestions-title">{t('improve_title', 'How can we improve?')}</h5>
                <p className="suggestions-subtitle">{t('improve_desc', 'We welcome your feedback')}</p>
            </div>
            <button className="suggestion-button" onClick={handlePress}>
                {t('give_suggestion', 'Give Suggestions')}
            </button>
        </div>
    );
};

export default SuggestionsFooter;

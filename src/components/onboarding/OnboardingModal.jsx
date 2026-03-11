import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import Button from '../common/Button';
import './OnboardingModal.css';

const OnboardingModal = ({ visible, onClose, slides, onFinish }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        if (visible) {
            setCurrentIndex(0);
            document.body.style.overflow = 'hidden'; // Block background scroll
        } else {
            document.body.style.overflow = 'auto';
        }
        return () => { document.body.style.overflow = 'auto'; };
    }, [visible]);

    if (!visible) return null;

    const handleNext = () => {
        if (currentIndex < slides.length - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            onFinish();
        }
    };

    const handleBack = () => {
        if (currentIndex > 0) {
            setCurrentIndex(prev => prev - 1);
        } else {
            onClose(); // Close if on first slide (Skip behavior)
        }
    };

    return (
        <div className="onboarding-overlay">
            <div className="onboarding-modal">
                {/* Header */}
                <div className="onboarding-header">
                    <button onClick={handleBack} className="nav-icon-btn">
                        <ChevronLeft size={28} />
                        <span className="header-title">{slides[currentIndex].title}</span>
                    </button>
                    <button onClick={onClose} className="nav-icon-btn close-btn">
                        <X size={24} />
                    </button>
                </div>

                {/* Slide Content */}
                <div className="onboarding-content">
                    <div className="image-placeholder">
                        {/* Image logic can go here */}
                    </div>

                    <div className="text-content">
                        {slides[currentIndex].heading && (
                            <h2 className="slide-heading">{slides[currentIndex].heading}</h2>
                        )}
                        <p className="slide-description">{slides[currentIndex].description}</p>

                        {slides[currentIndex].list && (
                            <ul className="slide-list">
                                {slides[currentIndex].list.map((item, i) => (
                                    <li key={i}>• {item}</li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* Footer / Controls */}
                <div className="onboarding-footer">
                    <div className="pagination">
                        {slides.map((_, index) => (
                            <div
                                key={index}
                                className={`dot ${index === currentIndex ? 'active' : ''}`}
                            />
                        ))}
                    </div>

                    {currentIndex === slides.length - 1 ? (
                        <Button variant="primary" onClick={onFinish} className="action-btn">
                            {slides[currentIndex].buttonText || 'Get Started'}
                        </Button>
                    ) : (
                        <Button variant="primary" onClick={handleNext} className="action-btn">
                            Continue
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OnboardingModal;

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Truck, Recycle, ShieldCheck, MapPin, ChevronRight, ArrowRight } from 'lucide-react';
import Button from '../../components/common/Button';
import logoMain from '../../assets/logo-main.png';
import './LaunchOnboarding.css';

const slides = [
    {
        id: 'welcome',
        backgroundColor: '#001C64',
        heading: 'Buy and Sell within Walking Distance',
        description: 'Discover hidden gems right around the corner while reducing your carbon footprint.',
        primaryButton: 'Get Started',
        secondaryButton: 'Skip',
        textColor: '#FFFFFF'
    },
    {
        id: 'community',
        backgroundColor: '#FFFFFF',
        icon: <Users size={80} color="#001C64" />,
        heading: 'Trusted Local Community',
        description: 'Interact directly with verified neighbors. No shipping wait times, no hidden costs.',
        textColor: '#1a1a1a'
    },
    {
        id: 'eco',
        backgroundColor: '#FFFFFF',
        icon: <Recycle size={80} color="#001C64" />,
        heading: 'Sustainable Living',
        description: 'Every local item you buy or sell saves a box and a delivery truck trip. Shop green.',
        textColor: '#1a1a1a'
    },
    {
        id: 'free_membership',
        backgroundColor: '#FFFFFF',
        icon: <ShieldCheck size={80} color="#001C64" />,
        heading: '1 Year Free Membership',
        description: 'Join today and get a complimentary Green badge for all your listings. 100% free for the first year.',
        primaryButton: "Let's Go!",
        textColor: '#1a1a1a'
    }
];

const LaunchOnboarding = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const navigate = useNavigate();

    const handleNext = () => {
        if (currentSlide < slides.length - 1) {
            setCurrentSlide(currentSlide + 1);
        } else {
            handleComplete();
        }
    };

    const handleComplete = () => {
        localStorage.setItem('onboarding_seen', 'true');
        // Let the parent know we're done or navigate
        window.dispatchEvent(new CustomEvent('onboarding_complete'));
    };

    const slide = slides[currentSlide];

    return (
        <div className="onboarding-screen" style={{ backgroundColor: slide.backgroundColor, color: slide.textColor }}>
            <div className="onboarding-content-wrapper">
                <div className="onboarding-slide-content">
                    {slide.icon && (
                        <div className="onboarding-icon">
                            {slide.icon}
                        </div>
                    )}
                    
                    <h1 className="onboarding-heading">{slide.heading}</h1>
                    <p className="onboarding-description">{slide.description}</p>
                </div>
            </div>

            <div className="onboarding-footer">
                <div className="slide-indicators">
                    {slides.map((_, index) => (
                        <div 
                            key={index} 
                            className={`indicator ${index === currentSlide ? 'active' : ''}`}
                            style={{ backgroundColor: slide.textColor === '#FFFFFF' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.1)' }}
                        >
                            {index === currentSlide && (
                                <div className="indicator-active" style={{ backgroundColor: slide.textColor }}></div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="button-group">
                    {slide.primaryButton && (
                        <Button 
                            className="btn-onboarding-primary"
                            onClick={handleNext}
                            style={{ 
                                backgroundColor: slide.textColor === '#FFFFFF' ? '#FFFFFF' : '#001C64',
                                color: slide.textColor === '#FFFFFF' ? '#001C64' : '#FFFFFF',
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px'
                            }}
                        >
                            {slide.primaryButton}
                            <ArrowRight size={20} />
                        </Button>
                    )}
                    {slide.secondaryButton && (
                        <button 
                            className="btn-onboarding-secondary"
                            onClick={handleComplete}
                            style={{ color: slide.textColor }}
                        >
                            {slide.secondaryButton}
                        </button>
                    )}
                    {!slide.primaryButton && (
                        <Button 
                            className="btn-onboarding-primary"
                            onClick={handleNext}
                            style={{ 
                                backgroundColor: '#001C64',
                                color: '#FFFFFF'
                            }}
                        >
                            Next
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LaunchOnboarding;

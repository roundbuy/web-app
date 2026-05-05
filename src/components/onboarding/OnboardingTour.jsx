import React, { useState, useEffect, useCallback, useMemo } from 'react';
import ReactDOM from 'react-dom';
import { X, ChevronRight, ChevronLeft } from 'lucide-react';
import './OnboardingTour.css';

const OnboardingTour = ({ onComplete, onSkip, isAuthenticated, phase = 2 }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [coords, setCoords] = useState({ top: 0, left: 0, width: 0, height: 0 });
    const [isVisible, setIsVisible] = useState(false);

    const steps = useMemo(() => {
        if (phase === 1 && !isAuthenticated) {
            return [{
                target: '#tour-location-modal-content',
                title: '📍 Find Items Nearby',
                content: 'Search for your city or use current location to see products and deals in your local neighborhood.',
                position: 'bottom'
            }];
        }

        return [
            {
                target: '#tour-filter-chips',
                title: '🔍 Filter Chips',
                content: 'Quickly filter by distance, category, price and more to find exactly what you\'re looking for.',
                position: 'bottom'
            },
            {
                target: '#tour-user-menu',
                title: '👤 User Account',
                content: 'Access your profile, listings, and personal settings from this menu.',
                position: 'bottom-left'
            },
            {
                target: '#tour-view-toggle',
                title: '🗺️ Map or List View',
                content: 'Prefer a map view? Switch between list and map views to see items exactly how you want.',
                position: 'top'
            },
            {
                target: '#tour-distance-slider',
                title: '📍 Search Radius',
                content: 'Adjust how far you\'re willing to go. Find items within walking distance or expand your search.',
                position: 'top'
            }
        ];
    }, [isAuthenticated, phase]);

    // Reset current step when phase changes
    useEffect(() => {
        setCurrentStep(0);
        setIsVisible(false);
    }, [phase]);

    const handleNext = useCallback(() => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            onComplete();
        }
    }, [currentStep, steps, onComplete]);

    const handlePrev = useCallback(() => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        }
    }, [currentStep]);

    const updateStep = useCallback(() => {
        const step = steps[currentStep];
        if (!step) return;

        const element = document.querySelector(step.target);
        console.log(`Tour checking target: ${step.target}`, element);

        if (element) {
            const rect = element.getBoundingClientRect();
            // Check if element is actually visible (has size)
            if (rect.width === 0 || rect.height === 0) {
                console.warn(`Tour target ${step.target} has no size, skipping...`);
                handleNext();
                return;
            }

            setCoords({
                top: rect.top,
                left: rect.left,
                width: rect.width,
                height: rect.height
            });
            setIsVisible(true);
            
            // Scroll into view if needed only for non-fixed elements
            const style = window.getComputedStyle(element);
            if (style.position !== 'fixed') {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        } else {
            console.warn(`Tour target ${step.target} not found, skipping to next...`);
            handleNext();
        }
    }, [currentStep, steps, handleNext]);

    useEffect(() => {
        // Delay slightly to ensure component is mounted and layout is stable
        const timer = setTimeout(updateStep, 500);
        
        // We still want to update on resize and scroll in case layout shifts
        window.addEventListener('resize', updateStep);
        window.addEventListener('scroll', updateStep);

        return () => {
            clearTimeout(timer);
            window.removeEventListener('resize', updateStep);
            window.removeEventListener('scroll', updateStep);
        };
    }, [updateStep]);

    if (!isVisible) return null;

    const step = steps[currentStep];

    return ReactDOM.createPortal(
        <div className="tour-overlay">
            <div className="tour-mask" style={{
                '--mask-top': `${coords.top}px`,
                '--mask-left': `${coords.left}px`,
                '--mask-width': `${coords.width}px`,
                '--mask-height': `${coords.height}px`
            }} />
            
            <div 
                className={`tour-tooltip tour-pos-${step.position}`}
                style={{
                    top: step.position.includes('bottom') ? `${coords.top + coords.height + 20}px` : 'auto',
                    bottom: step.position.includes('top') ? `${window.innerHeight - coords.top + 20}px` : 'auto',
                    left: step.position.includes('left') ? 'auto' : `${coords.left + coords.width / 2}px`,
                    right: step.position.includes('left') ? `${window.innerWidth - (coords.left + coords.width)}px` : 'auto',
                    transform: step.position.includes('left') ? 'none' : 'translateX(-50%)'
                }}
            >
                <div className="tour-progress">
                    <div className="progress-bar" style={{ 
                        width: `${((phase === 1 ? currentStep + 1 : currentStep + (isAuthenticated ? 1 : 2)) / (isAuthenticated ? 4 : 5)) * 100}%` 
                    }} />
                </div>
                
                <button className="tour-close" onClick={onSkip}>
                    <X size={18} />
                </button>

                <div className="tour-content">
                    <span className="tour-step-indicator">
                        Step {phase === 1 ? currentStep + 1 : currentStep + (isAuthenticated ? 1 : 2)} of {isAuthenticated ? 4 : 5}
                    </span>
                    <h3>{step.title}</h3>
                    <p>{step.content}</p>
                </div>

                <div className="tour-footer">
                    <button className="tour-btn tour-btn-skip" onClick={onSkip}>Skip</button>
                    <div className="tour-nav">
                        {currentStep > 0 && (
                            <button className="tour-btn tour-btn-nav" onClick={handlePrev}>
                                <ChevronLeft size={18} />
                                Back
                            </button>
                        )}
                        <button className="tour-btn tour-btn-next" onClick={handleNext}>
                            {currentStep === steps.length - 1 ? 'Got it!' : 'Next'}
                            {currentStep < steps.length - 1 && <ChevronRight size={18} />}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default OnboardingTour;

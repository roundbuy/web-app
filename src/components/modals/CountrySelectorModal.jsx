import React from 'react';
import { X } from 'lucide-react';
import { useCountry } from '../../context/CountryContext';
import './CountrySelectorModal.css';

const CountrySelectorModal = () => {
    const { isModalOpen, closeModal, selectCountry, countries } = useCountry();

    if (!isModalOpen) return null;

    return (
        <div className="csm-overlay" onClick={closeModal}>
            <div className="csm-card" onClick={e => e.stopPropagation()}>
                <div className="csm-header">
                    <h2 className="csm-title">Where do you live?</h2>
                    <button className="csm-close-btn" onClick={closeModal} aria-label="Close">
                        <X size={20} />
                    </button>
                </div>

                <div className="csm-list">
                    {countries.map(country => (
                        <button
                            key={country.code}
                            className="csm-row"
                            onClick={() => selectCountry(country)}
                        >
                            <span className="csm-flag" role="img" aria-label={country.name}>
                                {country.flag}
                            </span>
                            <span className="csm-country-name">{country.name}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default CountrySelectorModal;

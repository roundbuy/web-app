import React from 'react';
import './Input.css';

const Input = ({
    label,
    error,
    id,
    className = '',
    containerClassName = '',
    suffix,
    ...props
}) => {
    return (
        <div className={`input-group ${containerClassName}`}>
            {label && <label htmlFor={id} className="input-label">{label}</label>}
            <div className="input-field-wrapper">
                <input
                    id={id}
                    className={`input-field ${error ? 'input-error' : ''} ${className}`}
                    {...props}
                />
                {suffix && <div className="input-suffix">{suffix}</div>}
            </div>
            {error && <span className="input-error-message">{error}</span>}
        </div>
    );
};

export default Input;

import React from 'react';

const SectionHeader = ({ title }) => {
    if (!title) return null;

    return (
        <div style={{ margin: '8px 0', padding: '0 5px' }}>
            <h3 style={{
                fontSize: '12px',
                fontWeight: '600',
                color: '#a0a0a0',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                margin: 0
            }}>
                {title}
            </h3>
        </div>
    );
};

export default SectionHeader;

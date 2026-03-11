import React from 'react';

const BannerAdCard = ({ banner }) => {
    if (!banner) return null;

    const { image_url, link_url, size } = banner;

    const handlePress = () => {
        if (link_url) {
            window.open(link_url, '_blank', 'noopener,noreferrer');
        }
    };

    // Responsive widths mapping
    const getCardClass = () => {
        switch (size) {
            case 'small': return 'banner-ad-small';
            case 'medium': return 'banner-ad-medium';
            case 'large': return 'banner-ad-large';
            default: return 'banner-ad-medium';
        }
    };

    return (
        <div
            className={`banner-container ${getCardClass()}`}
            onClick={handlePress}
            style={{
                margin: '16px 0',
                borderRadius: '12px',
                overflow: 'hidden',
                backgroundColor: '#f0f0f0',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                cursor: link_url ? 'pointer' : 'default',
                position: 'relative'
            }}
        >
            <img
                src={image_url}
                alt="Advertisement"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                padding: '4px 8px',
                borderRadius: '4px',
                color: '#fff',
                fontSize: '10px',
                fontWeight: '600'
            }}>
                Ad
            </div>
            <style>{`
                .banner-container { transition: transform 0.2s ease; }
                .banner-container:hover { transform: translateY(-2px); }
                .banner-ad-small { height: 180px; width: calc(50% - 8px); display: inline-block; margin-right: 8px; }
                .banner-ad-medium { height: 200px; width: 100%; }
                .banner-ad-large { height: 440px; width: 100%; }
                @media (max-width: 768px) {
                    .banner-ad-small { width: 100%; margin-right: 0; }
                }
            `}</style>
        </div>
    );
};

export default BannerAdCard;

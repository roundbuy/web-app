import React, { useState, useEffect } from 'react';
import { Copy, CheckCircle, Share2, Loader2 } from 'lucide-react';
import api from '../../../services/api';
import './Share.css';

const Share = () => {
    const [referralCode, setReferralCode] = useState('');
    const [copied, setCopied] = useState(false);
    const [loading, setLoading] = useState(true);

    const shareUrl = referralCode
        ? `${window.location.origin}/register?ref=${referralCode}`
        : `${window.location.origin}/register`;

    useEffect(() => {
        api.get('/rewards/referrals')
            .then(res => {
                if (res.data?.success && res.data?.data?.referralCode) {
                    setReferralCode(res.data.data.referralCode);
                }
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const handleCopy = () => {
        navigator.clipboard.writeText(shareUrl).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    const handleShare = (platform) => {
        const text = encodeURIComponent('Join me on RoundBuy – the smart marketplace for buying and selling!');
        const url = encodeURIComponent(shareUrl);
        const links = {
            whatsapp: `https://wa.me/?text=${text}%20${url}`,
            twitter: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
            facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
            email: `mailto:?subject=Join%20RoundBuy&body=${text}%20${url}`,
        };
        window.open(links[platform], '_blank');
    };

    return (
        <div className="sh-container">
            <div className="sh-header-icon">
                <Share2 size={40} color="#001F5F" />
            </div>
            <h3 className="sh-heading">Share RoundBuy</h3>
            <p className="sh-desc">
                Invite friends to join RoundBuy using your referral link. When they sign up, you both benefit!
            </p>

            {loading ? (
                <div className="sh-loading"><Loader2 size={24} className="spin" /></div>
            ) : (
                <>
                    {referralCode && (
                        <div className="sh-code-section">
                            <p className="sh-code-lbl">Your referral code</p>
                            <div className="sh-code-box">{referralCode}</div>
                        </div>
                    )}

                    <div className="sh-link-section">
                        <p className="sh-link-lbl">Your referral link</p>
                        <div className="sh-link-row">
                            <input className="sh-link-input" value={shareUrl} readOnly />
                            <button className="sh-copy-btn" onClick={handleCopy}>
                                {copied ? <CheckCircle size={18} color="#22c55e" /> : <Copy size={18} />}
                                {copied ? 'Copied!' : 'Copy'}
                            </button>
                        </div>
                    </div>

                    <div className="sh-social-section">
                        <p className="sh-social-lbl">Share via</p>
                        <div className="sh-social-row">
                            <button className="sh-social-btn whatsapp" onClick={() => handleShare('whatsapp')}>
                                <svg viewBox="0 0 24 24" width="22" height="22" fill="#fff"><path d="M20.52 3.48A12 12 0 0 0 1.34 17.1L0 24l6.87-1.8A12 12 0 1 0 20.52 3.48zm-8.52 18a10 10 0 0 1-5.1-1.4l-.36-.22-3.73.98.99-3.65-.24-.38A10 10 0 1 1 12 21.5zm5.56-7.5c-.3-.15-1.79-.88-2.07-.98-.27-.1-.47-.15-.67.15-.2.3-.77.98-.95 1.18-.17.2-.35.22-.65.08-.3-.15-1.27-.47-2.42-1.49-.9-.8-1.5-1.78-1.67-2.08-.18-.3-.02-.46.13-.61.14-.14.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.21-.24-.58-.49-.5-.67-.51H8.3c-.18 0-.47.07-.72.35-.24.28-.93.91-.93 2.22s.95 2.58 1.09 2.76c.13.18 1.87 2.85 4.53 4 .63.27 1.13.43 1.51.55.64.2 1.22.17 1.68.10.51-.08 1.58-.65 1.8-1.28.22-.63.22-1.17.15-1.28-.07-.11-.27-.18-.57-.32z"/></svg>
                                WhatsApp
                            </button>
                            <button className="sh-social-btn twitter" onClick={() => handleShare('twitter')}>
                                <svg viewBox="0 0 24 24" width="22" height="22" fill="#fff"><path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/></svg>
                                Twitter
                            </button>
                            <button className="sh-social-btn facebook" onClick={() => handleShare('facebook')}>
                                <svg viewBox="0 0 24 24" width="22" height="22" fill="#fff"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                                Facebook
                            </button>
                            <button className="sh-social-btn email" onClick={() => handleShare('email')}>
                                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                                Email
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Share;

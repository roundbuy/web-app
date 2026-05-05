import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import advertisementService from '../../services/advertisementService';

const PublishAd = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [ad, setAd] = useState(null);
    const [timeLeft, setTimeLeft] = useState(300); // 5 mins
    const [status, setStatus] = useState('review');

    useEffect(() => {
        const fetchAd = async () => {
            try {
                const res = await advertisementService.getAdvertisementDetails(id);
                if (res.success) setAd(res.data.advertisement);
            } catch (err) {
                console.error(err);
            }
        };
        fetchAd();

        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    setStatus('published');
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [id]);

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div style={{minHeight:'100vh', padding:'60px 20px', backgroundColor:'#f5f5f5', display:'flex', justifyContent:'center'}}>
            <div style={{maxWidth:'600px', width:'100%', backgroundColor:'#fff', borderRadius:'12px', padding:'40px', textAlign:'center', boxShadow:'0 4px 12px rgba(0,0,0,0.05)'}}>
                <div style={{
                    width:'100px', height:'100px', borderRadius:'50%', margin:'0 auto 24px',
                    backgroundColor: status === 'review' ? '#FF9800' : '#4CAF50',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:'48px', color:'white'
                }}>
                    {status === 'review' ? '⏳' : '✓'}
                </div>
                
                <h1 style={{fontSize:'28px', marginBottom:'12px'}}>Success!</h1>
                <p style={{fontSize:'16px', color:'#555', marginBottom:'32px'}}>
                    Your advertisement "{ad?.title}" has been submitted.
                </p>

                <div style={{backgroundColor:'#f9f9f9', padding:'24px', borderRadius:'8px', textAlign:'left', marginBottom:'32px'}}>
                    <div style={{display:'flex', justifyContent:'space-between', marginBottom:'16px'}}>
                        <span style={{color:'#666'}}>Ad ID:</span>
                        <span style={{fontWeight:'600'}}>#{id}</span>
                    </div>
                    <div style={{display:'flex', justifyContent:'space-between', marginBottom:'16px', alignItems:'center'}}>
                        <span style={{color:'#666'}}>Status:</span>
                        <span style={{padding:'6px 12px', borderRadius:'16px', backgroundColor: status === 'review' ? '#FF9800' : '#4CAF50', color:'#fff', fontSize:'14px', fontWeight:'600'}}>
                            {status === 'review' ? 'Under Review' : 'Published'}
                        </span>
                    </div>

                    {status === 'review' && (
                        <div style={{backgroundColor:'#FFF3E0', padding:'16px', borderRadius:'8px'}}>
                            <div style={{display:'flex', justifyContent:'space-between', marginBottom:'8px'}}>
                                <span style={{color:'#E65100', fontWeight:'600'}}>Review Time Remaining:</span>
                                <span style={{color:'#E65100', fontWeight:'700', fontFamily:'monospace', fontSize:'20px'}}>{formatTime(timeLeft)}</span>
                            </div>
                            <p style={{margin:0, fontSize:'13px', color:'#666', lineHeight:'1.5'}}>
                                Your ad is being reviewed for quality and compliance. It will be automatically published once approved.
                            </p>
                        </div>
                    )}

                    {status === 'published' && (
                        <div style={{backgroundColor:'#E8F5E9', padding:'16px', borderRadius:'8px', textAlign:'center'}}>
                            <p style={{margin:0, color:'#2E7D32', fontWeight:'600'}}>🎉 Your ad is now live and visible to buyers!</p>
                        </div>
                    )}
                </div>

                <div style={{display:'flex', flexDirection:'column', gap:'16px'}}>
                    <button style={{padding:'16px', borderRadius:'24px', background:'#111', color:'#fff', border:'none', fontSize:'16px', fontWeight:'600', cursor:'pointer'}} onClick={() => navigate('/settings/my-ads')}>
                        View My Ads
                    </button>
                    <button style={{padding:'16px', borderRadius:'24px', background:'#fff', color:'#111', border:'2px solid #111', fontSize:'16px', fontWeight:'600', cursor:'pointer'}} onClick={() => navigate('/search')}>
                        Go to Home
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PublishAd;

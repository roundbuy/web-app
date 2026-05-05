import React from 'react';
import rewardsService from '../../../services/rewardsService';
import './LotteryWinners.css';

const LotteryWinners = ({ onBack }) => {
    const [winners, setWinners] = React.useState([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchWinners = async () => {
            try {
                const res = await rewardsService.getLotteryInfo();
                if (res.success) {
                    setWinners(res.data.winners || []);
                }
            } catch (err) {
                console.error('Failed to fetch winners', err);
            } finally {
                setLoading(false);
            }
        };
        fetchWinners();
    }, []);

    const monthNames = ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    return (
        <div className="lottery-winners-container">
            <header className="lottery-header">
                <button className="back-btn" onClick={onBack}>← Back</button>
                <h1 className="lottery-title">Lottery Winners</h1>
                <p className="lottery-subtitle">Congratulations to our lucky winners!</p>
            </header>

            {loading ? (
                <div className="lottery-loading">Loading winners...</div>
            ) : (
                <div className="winners-list">
                    {winners.length > 0 ? (
                        winners.map((winner) => (
                            <div key={winner.id} className="winner-card">
                                <div className="winner-avatar">
                                    {winner.username.charAt(0).toUpperCase()}
                                </div>
                                <div className="winner-info">
                                    <h3 className="winner-name">{winner.username}</h3>
                                    <p className="winner-date">{monthNames[winner.month - 1]} {winner.year}</p>
                                </div>
                                <div className="winner-prize">
                                    <span className="prize-label">Won</span>
                                    <span className="prize-amount">${winner.amount.toFixed(2)}</span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="no-winners">No winners found yet. Be the first!</div>
                    )}
                </div>
            )}

            <div className="lottery-footer-note">
                <p>Winners are announced on the 1st of every month.</p>
            </div>
        </div>
    );
};

export default LotteryWinners;

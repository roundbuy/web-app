import React from 'react';
import rewardsService from '../../../services/rewardsService';
import './LotteryCreditStatus.css';

const LotteryCreditStatus = ({ onBack }) => {
    const [status, setStatus] = React.useState(null);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchStatus = async () => {
            try {
                // In my backend update, I added lottery_credits to user profile
                const res = await rewardsService.getLevelStatus();
                if (res.success) {
                    setStatus(res.data);
                }
            } catch (err) {
                console.error('Failed to fetch credit status', err);
            } finally {
                setLoading(false);
            }
        };
        fetchStatus();
    }, []);

    const credits = status?.lottery_credits || 0;
    const required = 50; // Every 50 credits could be a ticket
    const progress = (credits % required) / required * 100;
    const tickets = Math.floor(credits / required);

    return (
        <div className="lottery-credit-container">
            <header className="lottery-header">
                <button className="back-btn" onClick={onBack}>← Back</button>
                <h1 className="lottery-title">Credit Status</h1>
                <p className="lottery-subtitle">Your progress towards the monthly jackpot!</p>
            </header>

            {loading ? (
                <div className="lottery-loading">Checking your credits...</div>
            ) : (
                <div className="credit-content">
                    <div className="credit-summary-card">
                        <div className="ticket-count">
                            <span className="count-num">{tickets}</span>
                            <span className="count-label">Active Tickets</span>
                        </div>
                        <div className="progress-section">
                            <p className="progress-text">Next Ticket: {credits % required} / {required} Credits</p>
                            <div className="progress-bar-bg">
                                <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
                            </div>
                        </div>
                    </div>

                    <div className="credit-history-section">
                        <h2 className="section-title">How to earn credits?</h2>
                        <div className="earn-method">
                            <div className="method-icon">✓</div>
                            <div className="method-details">
                                <p className="method-name">Invite a neighbor</p>
                                <p className="method-reward">+10 Credits</p>
                            </div>
                        </div>
                        <div className="earn-method">
                            <div className="method-icon">✓</div>
                            <div className="method-details">
                                <p className="method-name">Publish an advertisement</p>
                                <p className="method-reward">+5 Credits</p>
                            </div>
                        </div>
                        <div className="earn-method">
                            <div className="method-icon">✓</div>
                            <div className="method-details">
                                <p className="method-name">Complete a purchase</p>
                                <p className="method-reward">+15 Credits</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LotteryCreditStatus;

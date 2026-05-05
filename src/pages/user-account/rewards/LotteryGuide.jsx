import React from 'react';
import './LotteryGuide.css';

const LotteryGuide = ({ onBack }) => {
    return (
        <div className="lottery-guide-container">
            <header className="lottery-header">
                <button className="back-btn" onClick={onBack}>← Back</button>
                <h1 className="lottery-title">Lottery Guide</h1>
                <p className="lottery-subtitle">Learn how to participate and win big!</p>
            </header>

            <div className="guide-content">
                <section className="guide-section">
                    <h2 className="section-title">What is the RoundBuy Lottery?</h2>
                    <p className="section-text">
                        The RoundBuy Lottery is our monthly community reward program. We set aside a portion of our platform fees into a "Jackpot" that is distributed to lucky users every month.
                    </p>
                </section>

                <section className="guide-section">
                    <h2 className="section-title">How to Enter?</h2>
                    <div className="guide-step">
                        <div className="step-num">1.</div>
                        <div className="step-info">
                            <strong>Earn Credits:</strong> You earn credits by being an active member. Inviting neighbors, posting ads, and completing sales all contribute.
                        </div>
                    </div>
                    <div className="guide-step">
                        <div className="step-num">2.</div>
                        <div className="step-info">
                            <strong>Get Tickets:</strong> Every 50 credits you earn automatically converts into one lottery ticket.
                        </div>
                    </div>
                    <div className="guide-step">
                        <div className="step-num">3.</div>
                        <div className="step-info">
                            <strong>The Draw:</strong> On the 1st of each month, we randomly select winners from the pool of active tickets.
                        </div>
                    </div>
                </section>

                <section className="guide-section">
                    <h2 className="section-title">The Prizes</h2>
                    <p className="section-text">
                        The top prize is a cash reward directly deposited into your RoundBuy Wallet. Other prizes include visibility boosts for your ads and Green memberships for your friends.
                    </p>
                    <div className="prize-highlights">
                        <div className="prize-tag">CASH JACKPOT</div>
                        <div className="prize-tag">AD BOOSTS</div>
                        <div className="prize-tag">MEMBERSHIPS</div>
                    </div>
                </section>

                <footer className="guide-footer">
                    <button className="start-earning-btn" onClick={onBack}>Start Earning Credits</button>
                </footer>
            </div>
        </div>
    );
};

export default LotteryGuide;

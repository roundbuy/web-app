import React from 'react';
import { ChevronDown, ChevronUp, ChevronRight, Copy, CheckCircle, Info, Share2 } from 'lucide-react';
import rewardsService from '../../../services/rewardsService';
import LotteryWinners from './LotteryWinners';
import LotteryCreditStatus from './LotteryCreditStatus';
import LotteryGuide from './LotteryGuide';
import PopularSearchesRewards from './PopularSearchesRewards';
import './Rewards.css';

// ─────────────────────────────────────────────────────────────
// Level Detail View (Guide | Referral Code | Status | Redeem)
// ─────────────────────────────────────────────────────────────
const LevelDetailView = ({ reward, onBack }) => {
    const [activeTab, setActiveTab] = React.useState('Guide');
    const [referralCode, setReferralCode] = React.useState('');
    const [referrals, setReferrals] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [redeeming, setRedeeming] = React.useState(false);
    const [copied, setCopied] = React.useState(false);
    const [linkCopied, setLinkCopied] = React.useState(false);

    const referralLink = `${window.location.origin}/signup?ref=${referralCode || 'RB543229'}`;

    const requiredReferrals = reward?.requiredReferrals || 5;
    const progressCount = Math.min(reward?.progressCount || 0, requiredReferrals);
    const progressPercent = (progressCount / requiredReferrals) * 100;

    React.useEffect(() => {
        const fetchReferrals = async () => {
            try {
                setLoading(true);
                const res = await rewardsService.getReferrals();
                if (res.success && res.data) {
                    setReferralCode(res.data.referralCode || '');
                    setReferrals(res.data.referrals || []);
                }
            } catch (e) {
                console.error('Failed to fetch referrals', e);
            } finally {
                setLoading(false);
            }
        };
        fetchReferrals();
    }, []);

    const statusSteps = Array.from({ length: requiredReferrals }).map((_, i) => {
        const referral = referrals[i];
        let text = 'Pending...';
        let isCompleted = false;

        if (referral) {
            text = 'REFERRAL BINDING';
            isCompleted = true;
        } else if (i < progressCount) {
            text = 'REFERRAL COMPLETED';
            isCompleted = true;
        } else if (i === progressCount) {
            const remaining = requiredReferrals - progressCount;
            text = remaining > 0 ? `You need ${remaining} more` : 'All rewards earned!';
        }

        return {
            id: i + 1,
            text,
            username: referral ? referral.username : '',
            completed: isCompleted,
        };
    });

    const handleCopy = () => {
        navigator.clipboard.writeText(referralCode || 'RB543229').then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(referralLink).then(() => {
            setLinkCopied(true);
            setTimeout(() => setLinkCopied(false), 2000);
        });
    };

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'Join RoundBuy',
                    text: `Join me on RoundBuy and use my referral code: ${referralCode || 'RB543229'}`,
                    url: referralLink,
                });
            } catch (err) {
                console.error('Error sharing:', err);
            }
        } else {
            handleCopyLink();
        }
    };

    const handleRedeem = async () => {
        setRedeeming(true);
        try {
            const res = await rewardsService.redeemLevelReward(reward.id, null);
            if (res.success) {
                alert('Reward redeemed successfully!');
                onBack();
            } else {
                alert(res.message || 'Failed to redeem reward.');
            }
        } catch (e) {
            alert('Something went wrong during redemption.');
        } finally {
            setRedeeming(false);
        }
    };

    const TABS = ['Guide', 'Referral Code', 'Status', 'Redeem'];

    return (
        <div className="rw-detail-root">
            {/* Header */}
            <div className="rw-detail-header">
                <button className="rw-back-link" onClick={onBack}>← Back</button>
                <h2 className="rw-detail-title">{reward?.title || 'Earn Visibility'} — {reward?.points} pts</h2>
            </div>

            {/* Tabs */}
            <div className="rw-tabs">
                {TABS.map(tab => (
                    <button
                        key={tab}
                        className={`rw-tab-btn ${activeTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="rw-tab-content">
                {/* GUIDE */}
                {activeTab === 'Guide' && (
                    <div className="rw-guide">
                        <p className="rw-guide-title">Start enjoying the full benefits now!</p>
                        <p className="rw-guide-sub">
                            Including: 2x additional product locations to advertise and for extra visibility. Cheaper prices. Plus much more!
                        </p>

                        <div className="rw-guide-steps">
                            <div className="rw-guide-step">
                                <div className="rw-step-circle"><span>1</span></div>
                                <div className="rw-step-content">
                                    <strong>Become a Green member</strong>
                                    <p>Register, create yourself a User Account, and start inviting your friends.</p>
                                </div>
                            </div>
                            <div className="rw-guide-step">
                                <div className="rw-step-circle"><span>2</span></div>
                                <div className="rw-step-content">
                                    <strong>Give your Referral code to 5 friends</strong>
                                    <p>Get five friends to subscribe for Green membership for free.</p>
                                </div>
                            </div>
                            <div className="rw-guide-step">
                                <div className="rw-step-circle"><span>3</span></div>
                                <div className="rw-step-content">
                                    <strong>Earn reward, get Gold membership</strong>
                                    <p>As you get your friends to subscribe, you earn a reward for yourself.</p>
                                </div>
                            </div>
                        </div>

                        <div className="rw-learn-more">
                            <span>Learn more about <a href="#">Rewards</a></span>
                            <Info size={14} />
                        </div>

                        <button className="rw-action-btn" onClick={() => setActiveTab('Referral Code')}>
                            Start now
                        </button>
                    </div>
                )}

                {/* REFERRAL CODE */}
                {activeTab === 'Referral Code' && (
                    <div className="rw-guide">
                        <p className="rw-guide-title">Start enjoying the full benefits now!</p>
                        <p className="rw-guide-sub">
                            Including: 2x additional product locations to advertise and for extra visibility. Cheaper prices. Plus much more!
                        </p>

                        <div className="rw-code-section">
                            <p className="rw-guide-title" style={{ marginTop: '24px' }}>Referral code</p>
                            <p className="rw-guide-sub">
                                Give this referral code to 5 friends, and receive GOLD membership for free of charge.
                            </p>
                            <div className="rw-code-box">
                                <div className="rw-code-scissors">✂</div>
                                <p className="rw-code-text">{loading ? '...' : (referralCode || 'RB543229')}</p>
                                <button className="rw-copy-btn" onClick={handleCopy}>
                                    {copied ? <CheckCircle size={16} color="#22c55e" /> : <Copy size={16} />}
                                    {copied ? ' Copied!' : ' Copy'}
                                </button>
                            </div>
                            <p className="rw-unique-link">Your unique referral code!</p>

                            <div className="rw-link-section">
                                <p className="rw-guide-title">Referral link</p>
                                <p className="rw-guide-sub">
                                    Share this unique link with your friends to invite them directly.
                                </p>
                                <div className="rw-link-box">
                                    <input 
                                        type="text" 
                                        readOnly 
                                        value={referralLink} 
                                        className="rw-link-input"
                                    />
                                    <div className="rw-link-actions">
                                        <button className="rw-link-action-btn" onClick={handleCopyLink}>
                                            {linkCopied ? <CheckCircle size={16} color="#22c55e" /> : <Copy size={16} />}
                                            {linkCopied ? ' Copied!' : ' Copy'}
                                        </button>
                                        <button className="rw-link-action-btn share" onClick={handleShare}>
                                            <Share2 size={16} />
                                            Share
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="rw-learn-more">
                            <span>Learn more about <a href="#">Rewards</a></span>
                            <Info size={14} />
                        </div>

                        <button className="rw-action-btn" onClick={() => setActiveTab('Status')}>
                            Start now
                        </button>
                    </div>
                )}

                {/* STATUS */}
                {activeTab === 'Status' && (
                    <div className="rw-guide">
                        {/* Progress bar */}
                        <div className="rw-progress-box">
                            <div className="rw-progress-fill" style={{ width: `${progressPercent}%` }} />
                            <span className="rw-progress-label">{progressCount} of {requiredReferrals}</span>
                        </div>

                        <div className="rw-status-list">
                            {statusSteps.map(step => (
                                <div key={step.id} className="rw-status-row">
                                    <div className="rw-status-circle">{step.id}</div>
                                    <div className="rw-status-info">
                                        {step.completed ? (
                                            <>
                                                <strong>REFERRAL CODE {referralCode?.toUpperCase() || 'RBVYJFH9'}</strong>
                                                <span>username: {step.username || 'user'}</span>
                                            </>
                                        ) : (
                                            <p className="rw-status-pending">{step.text}</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="rw-learn-more">
                            <span>Learn more about <a href="#">Rewards</a></span>
                            <Info size={14} />
                        </div>
                    </div>
                )}

                {/* REDEEM */}
                {activeTab === 'Redeem' && (
                    <div className="rw-guide">
                        {/* Progress bar */}
                        <div className="rw-progress-box">
                            <div className="rw-progress-fill" style={{ width: `${progressPercent}%` }} />
                            <span className="rw-progress-label">{progressCount} of {requiredReferrals}</span>
                        </div>

                        <div className="rw-status-list">
                            {statusSteps.map(step => (
                                <div key={step.id} className="rw-status-row">
                                    <div className="rw-status-circle">{step.id}</div>
                                    <div className="rw-status-info">
                                        {step.completed ? (
                                            <>
                                                <strong>REFERRAL CODE {referralCode?.toUpperCase() || 'RBVYJFH9'}</strong>
                                                <span>username: {step.username || 'user'}</span>
                                            </>
                                        ) : (
                                            <p className="rw-status-pending">{step.text}</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="rw-learn-more">
                            <span>Learn more about <a href="#">Rewards</a></span>
                            <Info size={14} />
                        </div>

                        {progressCount >= requiredReferrals && !reward?.isRedeemed && (
                            <div className="rw-redeem-ready">
                                <CheckCircle size={52} color="#22c55e" />
                                <button
                                    className="rw-action-btn"
                                    onClick={handleRedeem}
                                    disabled={redeeming}
                                >
                                    {redeeming ? 'Redeeming...' : 'Redeem your reward'}
                                </button>
                            </div>
                        )}

                        {reward?.isRedeemed && (
                            <div className="rw-already-redeemed">
                                <CheckCircle size={52} color="#d1d5db" />
                                <p>Already Redeemed</p>
                            </div>
                        )}

                        <div className="rw-policy-footer">
                            <a href="#">Rewards Policy &amp; Disclaimers</a>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// ─────────────────────────────────────────────────────────────
// Main Rewards Page (3-level accordion with reward items)
// ─────────────────────────────────────────────────────────────
const Rewards = () => {
    const [loading, setLoading] = React.useState(true);
    const [userName, setUserName] = React.useState('');
    const [userPoints, setUserPoints] = React.useState(0);
    const [lifetimePoints, setLifetimePoints] = React.useState(0);
    const [currentLevel, setCurrentLevel] = React.useState(1);
    const [rewardsData, setRewardsData] = React.useState({ beginner: [], advanced: [], exclusive: [] });
    const [expandedLevels, setExpandedLevels] = React.useState({ 1: true, 2: false, 3: false });
    const [selectedReward, setSelectedReward] = React.useState(null);
    const [view, setView] = React.useState('main'); // 'main', 'lottery-winners', 'lottery-credits', 'lottery-guide', 'popular-searches'

    React.useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const [statusRes, rewardsRes] = await Promise.all([
                    rewardsService.getLevelStatus(),
                    rewardsService.getLevelRewards(),
                ]);

                if (statusRes?.success && statusRes.data) {
                    const lv = statusRes.data.currentLevel;
                    const lvNum = lv === 'exclusive' ? 3 : lv === 'advanced' ? 2 : 1;
                    setUserPoints(statusRes.data.currentPoints || 0);
                    setLifetimePoints(statusRes.data.lifetimePoints || 0);
                    setCurrentLevel(lvNum);
                    setUserName(statusRes.data.userName || '');
                    setExpandedLevels({ 1: lvNum === 1, 2: lvNum === 2, 3: lvNum === 3 });
                }

                if (rewardsRes?.success && rewardsRes.data) {
                    setRewardsData({
                        beginner: rewardsRes.data.beginner || [],
                        advanced: rewardsRes.data.advanced || [],
                        exclusive: rewardsRes.data.exclusive || [],
                    });
                }
            } catch (e) {
                console.error('Failed to load rewards data', e);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const toggleLevel = (lvl) => {
        setExpandedLevels(prev => ({ ...prev, [lvl]: !prev[lvl] }));
    };

    // Points progress (max 1000 for bar)
    const MAX_POINTS = 1000;
    const progress = Math.min((userPoints / MAX_POINTS) * 100, 100);
    const progressLabels = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];

    if (selectedReward) {
        return <LevelDetailView reward={selectedReward} onBack={() => setSelectedReward(null)} />;
    }

    if (view === 'lottery-winners') return <LotteryWinners onBack={() => setView('main')} />;
    if (view === 'lottery-credits') return <LotteryCreditStatus onBack={() => setView('main')} />;
    if (view === 'lottery-guide') return <LotteryGuide onBack={() => setView('main')} />;
    if (view === 'popular-searches') return <PopularSearchesRewards onBack={() => setView('main')} />;

    return (
        <div className="rw-root">
            {loading ? (
                <div className="rw-loading">Loading...</div>
            ) : (
                <>
                    {/* Page Header */}
                    <div className="rw-page-header">
                        <h2 className="rw-page-heading">
                            Welcome{userName ? ` ${userName}` : ''} to collect points and earn rewards
                        </h2>
                    </div>

                    {/* Points Balance */}
                    <div className="rw-balance-section">
                        <h3 className="rw-section-heading">Points Balance</h3>

                        <div className="rw-balance-row">
                            <div className="rw-levels-list">
                                <span className={`rw-level-label ${currentLevel === 1 ? 'active-level' : ''}`}>
                                    Level 1: Beginner
                                </span>
                                <span className={`rw-level-label ${currentLevel === 2 ? 'active-level' : ''}`}>
                                    Level 2: Advanced
                                </span>
                                <span className={`rw-level-label ${currentLevel === 3 ? 'active-level' : ''}`}>
                                    Level 3: Exclusive
                                </span>
                            </div>
                            <div className="rw-points-block">
                                <p className="rw-points-value">
                                    {userPoints} <span className="rw-pts-lbl">pts</span>
                                </p>
                                <p className="rw-points-sub">Current Points</p>
                                {lifetimePoints > 0 && (
                                    <p className="rw-lifetime-pts">{lifetimePoints} Lifetime Pts</p>
                                )}
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="rw-progress-bar-outer">
                            <div className="rw-progress-bar-fill" style={{ width: `${progress}%` }} />
                        </div>
                        <div className="rw-progress-labels">
                            {progressLabels.map(val => (
                                <span key={val}>{val}</span>
                            ))}
                        </div>
                    </div>

                    {/* Special Rewards / Parity Features */}
                    <div className="rw-special-section">
                        <h3 className="rw-section-heading">Lottery & Community</h3>
                        <div className="rw-special-grid">
                            <button className="rw-special-card lottery" onClick={() => setView('lottery-credits')}>
                                <div className="rw-special-icon">🏆</div>
                                <div className="rw-special-info">
                                    <span className="rw-special-title">Lottery Status</span>
                                    <span className="rw-special-sub">Check your tickets</span>
                                </div>
                            </button>
                            <button className="rw-special-card winners" onClick={() => setView('lottery-winners')}>
                                <div className="rw-special-icon">🎁</div>
                                <div className="rw-special-info">
                                    <span className="rw-special-title">Recent Winners</span>
                                    <span className="rw-special-sub">Monthly results</span>
                                </div>
                            </button>
                            <button className="rw-special-card trends" onClick={() => setView('popular-searches')}>
                                <div className="rw-special-icon">🔥</div>
                                <div className="rw-special-info">
                                    <span className="rw-special-title">Trending Now</span>
                                    <span className="rw-special-sub">Common searches</span>
                                </div>
                            </button>
                            <button className="rw-special-card guide" onClick={() => setView('lottery-guide')}>
                                <div className="rw-special-icon">📖</div>
                                <div className="rw-special-info">
                                    <span className="rw-special-title">How it works</span>
                                    <span className="rw-special-sub">Lottery Guide</span>
                                </div>
                            </button>
                        </div>
                    </div>

                    {/* Rewards Section */}
                    <div className="rw-rewards-section">
                        <h3 className="rw-section-heading">Rewards you can earn with points</h3>

                        {[
                            {
                                level: 1,
                                title: 'LEVEL 1: BEGINNER',
                                desc: 'Level 1 Beginner starts earning points from zero. You have six different rewards. There is no order of completion. Some you can earn once, while others repeatedly. Begin by choosing one below:',
                                items: rewardsData.beginner,
                            },
                            {
                                level: 2,
                                title: 'LEVEL 2: ADVANCED (100 PTS)',
                                desc: 'Advanced Level unlocks better rewards. Maintain points every year to stay here.',
                                items: rewardsData.advanced,
                            },
                            {
                                level: 3,
                                title: 'LEVEL 3: EXCLUSIVE (500 PTS)',
                                desc: 'Exclusive rewards for top tier members.',
                                items: rewardsData.exclusive,
                            },
                        ].map(({ level, title, desc, items }) => (
                            <div key={level} className="rw-level-section">
                                <button
                                    className="rw-level-header"
                                    onClick={() => toggleLevel(level)}
                                >
                                    <span className="rw-level-title">{title}</span>
                                    {expandedLevels[level] ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                </button>

                                {expandedLevels[level] && (
                                    <div className="rw-level-body">
                                        <p className="rw-level-desc">{desc}</p>
                                        {items.length === 0 ? (
                                            <p className="rw-no-items">No rewards available for this level yet.</p>
                                        ) : (
                                            items.map(item => {
                                                const isEarnableOnceRedeemed = item.isEarnableOnce && item.isRedeemed;
                                                const isComplete = item.progressCount >= item.requiredReferrals;
                                                const canRedeem = isComplete && !item.isRedeemed;

                                                return (
                                                    <button
                                                        key={item.id}
                                                        className={`rw-reward-item ${isEarnableOnceRedeemed ? 'disabled' : ''}`}
                                                        onClick={() => {
                                                            if (!isEarnableOnceRedeemed) setSelectedReward(item);
                                                        }}
                                                    >
                                                        <div className={`rw-pts-badge ${isEarnableOnceRedeemed ? 'badge-disabled' : ''}`}>
                                                            <span className="rw-badge-val">{item.points}</span>
                                                            <span className="rw-badge-lbl">pts</span>
                                                        </div>
                                                        <div className="rw-reward-info">
                                                            <div className="rw-reward-title-row">
                                                                <span className="rw-reward-title">{item.title}</span>
                                                                {canRedeem && <span className="rw-redeem-now">Redeem now!</span>}
                                                                {isEarnableOnceRedeemed && <span className="rw-earnable-once">Earnable once</span>}
                                                                {!item.isEarnableOnce && item.isRedeemed && <span className="rw-earnable-once">Earnable repeatedly</span>}
                                                            </div>
                                                            <p className="rw-reward-sub">{item.subtitle}</p>
                                                        </div>
                                                        <ChevronRight size={18} color="#6b7280" />
                                                    </button>
                                                );
                                            })
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="rw-policy-footer">
                        <span>Read our <a href="#">Rewards Policy &amp; Disclaimers</a></span>
                        <Info size={14} />
                    </div>
                </>
            )}
        </div>
    );
};

export default Rewards;

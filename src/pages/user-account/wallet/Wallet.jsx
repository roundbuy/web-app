import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../../context/TranslationContext';
import walletService from '../../../services/walletService';
import { 
    Wallet as WalletIcon, 
    ArrowDownCircle, 
    ArrowUpCircle, 
    RefreshCcw, 
    ShoppingCart, 
    Gift,
    Clock,
    Search,
    ChevronLeft,
    List,
    ChevronRight,
    Loader2
} from 'lucide-react';
import './Wallet.css';

const Wallet = () => {
    const { t } = useTranslation();
    const [balance, setBalance] = useState(0);
    const [currency, setCurrency] = useState('GBP');
    const [recentTransactions, setRecentTransactions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard', 'topup', 'withdraw', 'history'
    
    // Form States
    const [topupAmount, setTopupAmount] = useState('');
    const [withdrawAmount, setWithdrawAmount] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        fetchWalletData();
    }, []);

    const fetchWalletData = async () => {
        try {
            setIsLoading(true);
            const response = await walletService.getWallet();
            if (response.success && response.data) {
                setBalance(response.data.balance || 0);
                setCurrency(response.data.currency || 'GBP');
                setRecentTransactions(response.data.recent_transactions || []);
            }
        } catch (error) {
            console.error('Failed to load wallet:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        const val = parseFloat(amount);
        if (isNaN(val)) return '£0.00';
        return `£${val.toFixed(2)}`;
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    const getTransactionIcon = (category) => {
        switch (category) {
            case 'topup': return { icon: <ArrowUpCircle size={24} />, color: '#10b981', bg: '#10b98120' };
            case 'payment': return { icon: <ShoppingCart size={24} />, color: '#f59e0b', bg: '#f59e0b20' };
            case 'refund': return { icon: <RefreshCcw size={24} />, color: '#3b82f6', bg: '#3b82f620' };
            case 'withdrawal': return { icon: <ArrowDownCircle size={24} />, color: '#8b5cf6', bg: '#8b5cf620' };
            case 'bonus': return { icon: <Gift size={24} />, color: '#ec4899', bg: '#ec489920' };
            default: return { icon: <Clock size={24} />, color: '#6b7280', bg: '#6b728020' };
        }
    };

    const handleTopup = async () => {
        if (!topupAmount || parseFloat(topupAmount) <= 0) {
            alert('Please enter a valid amount');
            return;
        }
        try {
            setIsProcessing(true);
            const res = await walletService.initiateTopup(parseFloat(topupAmount));
            if (res.success) {
                alert('Top-up successful (Simulated)');
                setTopupAmount('');
                await fetchWalletData();
                setCurrentView('dashboard');
            }
        } catch (error) {
            alert('Top-up failed');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleWithdraw = async () => {
        if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
            alert('Please enter a valid amount');
            return;
        }
        if (parseFloat(withdrawAmount) > balance) {
            alert('Insufficient balance');
            return;
        }
        try {
            setIsProcessing(true);
            const res = await walletService.requestWithdrawal(parseFloat(withdrawAmount), 'bank_transfer', {});
            if (res.success) {
                alert('Withdrawal request submitted (Simulated)');
                setWithdrawAmount('');
                await fetchWalletData();
                setCurrentView('dashboard');
            }
        } catch (error) {
            alert('Withdrawal failed');
        } finally {
            setIsProcessing(false);
        }
    };

    const renderTransactionItem = (trx) => {
        const isCredit = trx.transaction_type === 'credit';
        const iconData = getTransactionIcon(trx.category);
        return (
            <div key={trx.id} className="wt-trx-item" onClick={() => setCurrentView('history')}>
                <div className="wt-trx-left">
                    <div className="wt-trx-icon" style={{ color: iconData.color, backgroundColor: iconData.bg }}>
                        {iconData.icon}
                    </div>
                    <div className="wt-trx-info">
                        <span className="wt-trx-title">{trx.description || trx.category}</span>
                        <span className="wt-trx-date">{formatDate(trx.created_at)}</span>
                    </div>
                </div>
                <div className="wt-trx-right">
                    <span className={`wt-trx-amt ${isCredit ? 'credit' : 'debit'}`}>
                        {isCredit ? '+' : '-'}{formatCurrency(trx.amount)}
                    </span>
                    <span className="wt-trx-bal">Bal: {formatCurrency(trx.balance_after)}</span>
                </div>
            </div>
        );
    };

    if (isLoading) {
        return (
            <div className="wallet-loading">
                <Loader2 size={40} className="spinner" color="var(--primary)" />
            </div>
        );
    }

    if (currentView === 'topup') {
        return (
            <div className="wt-subpage">
                <button className="wt-back-btn" onClick={() => setCurrentView('dashboard')}>
                    <ChevronLeft size={20} />
                    <span>Back</span>
                </button>
                <h2 className="wt-sub-title">Top Up Wallet</h2>
                <p className="wt-sub-desc">Select or enter an amount to add to your balance.</p>
                
                <div className="wt-amount-grid">
                    {[10, 20, 50, 100].map(amt => (
                        <button 
                            key={amt}
                            className={`wt-amt-pill ${parseFloat(topupAmount) === amt ? 'active' : ''}`}
                            onClick={() => setTopupAmount(amt.toString())}
                        >
                            £{amt}
                        </button>
                    ))}
                </div>

                <div className="wt-input-group">
                    <label>Amount (GBP)</label>
                    <input 
                        type="number" 
                        className="wt-input" 
                        placeholder="0.00" 
                        value={topupAmount}
                        onChange={(e) => setTopupAmount(e.target.value)}
                    />
                </div>

                <button className="wt-btn-primary" onClick={handleTopup} disabled={isProcessing}>
                    {isProcessing ? <Loader2 className="spinner" size={20} /> : 'Proceed to Payment'}
                </button>
            </div>
        );
    }

    if (currentView === 'withdraw') {
        return (
            <div className="wt-subpage">
                <button className="wt-back-btn" onClick={() => setCurrentView('dashboard')}>
                    <ChevronLeft size={20} />
                    <span>Back</span>
                </button>
                <h2 className="wt-sub-title">Withdraw Funds</h2>
                <p className="wt-sub-desc">Transfer funds to your linked bank account.</p>

                <div className="wt-input-group">
                    <label>Amount (Max {formatCurrency(balance)})</label>
                    <input 
                        type="number" 
                        className="wt-input" 
                        placeholder="0.00" 
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                    />
                </div>

                <button className="wt-btn-primary" onClick={handleWithdraw} disabled={isProcessing}>
                    {isProcessing ? <Loader2 className="spinner" size={20} /> : 'Request Withdrawal'}
                </button>
            </div>
        );
    }

    if (currentView === 'history') {
        return (
            <div className="wt-subpage">
                <button className="wt-back-btn" onClick={() => setCurrentView('dashboard')}>
                    <ChevronLeft size={20} />
                    <span>Back</span>
                </button>
                <h2 className="wt-sub-title">Transaction History</h2>
                <div className="wt-tx-list" style={{marginTop: 20}}>
                    {recentTransactions.map(renderTransactionItem)}
                </div>
            </div>
        );
    }

    return (
        <div className="wallet-container">
            <div className="wt-balance-card">
                <div className="wt-bal-header">
                    <WalletIcon size={20} />
                    <span>{t('account.avail_bal', 'Available Balance')}</span>
                </div>
                <div className="wt-bal-amount">
                    {formatCurrency(balance)}
                </div>
                <div className="wt-bal-currency">{currency}</div>
            </div>

            <div className="wt-actions-container">
                <button className="wt-action-btn" onClick={() => setCurrentView('topup')}>
                    <div className="wt-action-icon-wrapper" style={{ backgroundColor: '#4CAF5020' }}>
                        <ArrowUpCircle size={28} color="#4CAF50" />
                    </div>
                    <span>{t('account.top_up', 'Top Up')}</span>
                </button>
                <button className="wt-action-btn" onClick={() => setCurrentView('withdraw')}>
                    <div className="wt-action-icon-wrapper" style={{ backgroundColor: '#FF980020' }}>
                        <ArrowDownCircle size={28} color="#FF9800" />
                    </div>
                    <span>{t('account.withdraw', 'Withdraw')}</span>
                </button>
                <button className="wt-action-btn" onClick={() => setCurrentView('history')}>
                    <div className="wt-action-icon-wrapper" style={{ backgroundColor: '#2196F320' }}>
                        <List size={28} color="#2196F3" />
                    </div>
                    <span>{t('account.history', 'History')}</span>
                </button>
            </div>

            <div className="wt-transactions-section">
                <div className="wt-section-header">
                    <h3>{t('account.recent_tx', 'Recent Transactions')}</h3>
                    {recentTransactions.length > 0 && (
                        <button className="wt-see-all" onClick={() => setCurrentView('history')}>
                            {t('common.see_all', 'See All')}
                        </button>
                    )}
                </div>

                {recentTransactions.length === 0 ? (
                    <div className="wt-empty-state">
                        <Search size={48} />
                        <p>{t('account.no_tx', 'No transactions yet')}</p>
                    </div>
                ) : (
                    <div className="wt-tx-list">
                        {recentTransactions.slice(0, 5).map(renderTransactionItem)}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Wallet;

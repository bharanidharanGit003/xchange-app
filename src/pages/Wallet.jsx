import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Wallet,
    ArrowUpRight,
    ArrowDownLeft,
    HISTORY,
    CreditCard,
    TrendingUp,
    DollarSign,
    Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getTransactions, updateWalletBalance } from '../utils/firestore';

const WalletPage = () => {
    const { user, userProfile } = useAuth();
    const [balance, setBalance] = useState(0);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showTopUp, setShowTopUp] = useState(false);

    useEffect(() => {
        if (userProfile) {
            setBalance(userProfile.walletBalance || 0);
            loadTransactions();
        }
    }, [userProfile]);

    const loadTransactions = async () => {
        if (user) {
            const txs = await getTransactions(user.uid);
            setTransactions(txs);
            setLoading(false);
        }
    };

    const handleTopUp = async () => {
        // Simulation of payment gateway
        const amount = 500;
        await updateWalletBalance(user.uid, amount, 'credit', 'Wallet Top-up');
        setBalance(prev => prev + amount);
        loadTransactions();
        setShowTopUp(false);
        alert(`₹${amount} added successfully! (Demo Mode)`);
    };

    const TransactionItem = ({ tx }) => (
        <div className="glass" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1rem',
            marginBottom: '0.75rem',
            borderRadius: '16px',
            border: '1px solid var(--border)'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '12px',
                    background: tx.type === 'credit' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: tx.type === 'credit' ? 'var(--secondary)' : '#ef4444'
                }}>
                    {tx.type === 'credit' ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
                </div>
                <div>
                    <p style={{ fontWeight: '700', fontSize: '0.95rem' }}>{tx.description}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                        {tx.timestamp?.toDate ? tx.timestamp.toDate().toLocaleDateString() : 'Just now'}
                    </p>
                </div>
            </div>
            <span style={{
                fontWeight: '800',
                color: tx.type === 'credit' ? 'var(--secondary)' : 'white'
            }}>
                {tx.type === 'credit' ? '+' : '-'}₹{tx.amount}
            </span>
        </div>
    );

    return (
        <div style={{ paddingBottom: '80px', maxWidth: '600px', margin: '0 auto' }}>
            <header style={{ marginBottom: '2rem' }}>
                <h1 className="text-gradient" style={{ fontSize: '2rem', fontWeight: '900', marginBottom: '0.5rem' }}>My Wallet</h1>
                <p style={{ color: 'var(--text-dim)' }}>Manage your earnings and payments.</p>
            </header>

            {/* Balance Card */}
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                style={{
                    background: 'linear-gradient(135deg, var(--primary) 0%, #4338ca 100%)',
                    padding: '2rem',
                    borderRadius: '24px',
                    color: 'white',
                    marginBottom: '2rem',
                    boxShadow: '0 20px 40px -10px rgba(79, 70, 229, 0.5)',
                    position: 'relative',
                    overflow: 'hidden'
                }}
            >
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <p style={{ fontSize: '0.9rem', opacity: 0.8, marginBottom: '0.5rem' }}>Total Balance</p>
                    <h2 style={{ fontSize: '3rem', fontWeight: '900', marginBottom: '2rem' }}>
                        ₹{balance.toLocaleString()}
                    </h2>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button
                            onClick={() => setShowTopUp(true)}
                            style={{
                                flex: 1,
                                background: 'white',
                                color: 'var(--primary)',
                                border: 'none',
                                padding: '0.8rem',
                                borderRadius: '14px',
                                fontWeight: '700',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem',
                                cursor: 'pointer'
                            }}
                        >
                            <ArrowDownLeft size={18} /> Add Money
                        </button>
                        <button style={{
                            flex: 1,
                            background: 'rgba(255,255,255,0.2)',
                            color: 'white',
                            border: 'none',
                            padding: '0.8rem',
                            borderRadius: '14px',
                            fontWeight: '700',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            cursor: 'pointer'
                        }}>
                            <ArrowUpRight size={18} /> Withdraw
                        </button>
                    </div>
                </div>

                {/* Decorative Circles */}
                <div style={{ position: 'absolute', top: '-20%', right: '-10%', width: '200px', height: '200px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }} />
                <div style={{ position: 'absolute', bottom: '-20%', left: '-10%', width: '150px', height: '150px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%' }} />
            </motion.div>

            {/* Quick Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                <div className="glass" style={{ padding: '1.25rem', borderRadius: '18px', border: '1px solid var(--border)' }}>
                    <TrendingUp size={24} color="var(--secondary)" style={{ marginBottom: '0.75rem' }} />
                    <h3 style={{ fontSize: '1rem', fontWeight: '800' }}>Earnings</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Overview of your income.</p>
                </div>
                <div className="glass" style={{ padding: '1.25rem', borderRadius: '18px', border: '1px solid var(--border)' }}>
                    <Lock size={24} color="var(--accent)" style={{ marginBottom: '0.75rem' }} />
                    <h3 style={{ fontSize: '1rem', fontWeight: '800' }}>Escrow</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Funds held safely.</p>
                </div>
            </div>

            {/* Transactions */}
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1rem' }}>History</h3>
            <div>
                {loading ? (
                    <p style={{ textAlign: 'center', color: 'var(--text-dim)', padding: '2rem' }}>Loading history...</p>
                ) : transactions.length > 0 ? (
                    transactions.map((tx, i) => <TransactionItem key={i} tx={tx} />)
                ) : (
                    <div style={{ textAlign: 'center', padding: '3rem 1rem', opacity: 0.5 }}>
                        <HISTORY size={48} style={{ marginBottom: '1rem' }} />
                        <p>No transactions yet.</p>
                    </div>
                )}
            </div>

            {/* Top Up Modal */}
            {showTopUp && (
                <div className="modal-overlay" onClick={() => setShowTopUp(false)}>
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="glass"
                        style={{ padding: '2rem', borderRadius: '24px', width: '90%', maxWidth: '360px', textAlign: 'center' }}
                        onClick={e => e.stopPropagation()}
                    >
                        <CreditCard size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '900', marginBottom: '0.5rem' }}>Add Funds</h2>
                        <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                            Securely add money to pay for gigs.
                        </p>

                        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '16px', marginBottom: '1.5rem' }}>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '0.25rem' }}>Amount</p>
                            <h3 style={{ fontSize: '2rem', fontWeight: '900' }}>₹500</h3>
                        </div>

                        <button
                            className="btn-primary"
                            style={{ width: '100%', justifyContent: 'center', padding: '1rem', borderRadius: '14px' }}
                            onClick={handleTopUp}
                        >
                            Pay with UPI
                        </button>
                        <button
                            style={{ marginTop: '1rem', background: 'transparent', border: 'none', color: 'var(--text-dim)', fontSize: '0.9rem' }}
                            onClick={() => setShowTopUp(false)}
                        >
                            Cancel
                        </button>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default WalletPage;

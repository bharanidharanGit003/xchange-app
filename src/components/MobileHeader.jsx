import React from 'react';
import { Zap, Bell, User, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';

const MobileHeader = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [pendingCount, setPendingCount] = React.useState(0);

    React.useEffect(() => {
        if (!user) return;
        const q = query(
            collection(db, 'connections'),
            where('userId2', '==', user.uid),
            where('status', '==', 'pending')
        );
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setPendingCount(snapshot.size);
        });
        return () => unsubscribe();
    }, [user]);

    return (
        <header className="mobile-header">
            <div
                style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                onClick={() => navigate('/')}
            >
                <div style={{
                    width: '36px',
                    height: '36px',
                    background: 'linear-gradient(135deg, var(--primary) 0%, #4338ca 100%)',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)'
                }}>
                    <Zap size={20} color="white" fill="white" />
                </div>
                <span style={{
                    fontFamily: 'Outfit',
                    fontWeight: '800',
                    fontSize: '1.25rem',
                    letterSpacing: '-0.02em',
                    background: 'linear-gradient(135deg, #fff 0%, #a5b4fc 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                }}>Xcelerate</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button
                    onClick={() => navigate('/wallet')}
                    style={{
                        background: 'rgba(16, 185, 129, 0.1)',
                        border: '1px solid rgba(16, 185, 129, 0.2)',
                        padding: '0.5rem',
                        borderRadius: '12px',
                        color: 'var(--secondary)'
                    }}
                >
                    <Wallet size={20} />
                </button>
                <button
                    onClick={() => navigate('/network')}
                    style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid var(--border)',
                        padding: '0.5rem',
                        borderRadius: '12px',
                        color: pendingCount > 0 ? 'var(--primary)' : 'var(--text-muted)',
                        position: 'relative'
                    }}
                >
                    <Bell size={20} />
                    {pendingCount > 0 && (
                        <span style={{
                            position: 'absolute',
                            top: '4px',
                            right: '4px',
                            width: '8px',
                            height: '8px',
                            background: '#ef4444',
                            borderRadius: '50%',
                            border: '2px solid var(--bg-surface)'
                        }} />
                    )}
                </button>
                <div
                    onClick={() => navigate('/profile')}
                    style={{ cursor: 'pointer' }}
                >
                    <img
                        src={user?.photoURL || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user?.displayName || 'U')}
                        alt="Profile"
                        style={{ width: '36px', height: '36px', borderRadius: '10px', border: '2px solid var(--border-bright)' }}
                    />
                </div>
            </div>
        </header>
    );
};

export default MobileHeader;

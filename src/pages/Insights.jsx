import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Zap, Star, ShieldCheck, Users, TrendingUp } from 'lucide-react';
import { db } from '../firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';

const Insights = () => {
    const [leaderboard, setLeaderboard] = useState([]);
    const [stats, setStats] = useState({ totalUsers: 0, totalMissions: 0 });
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        setLoading(true);
        try {
            // Load Leaderboard
            const q = query(collection(db, 'users'), orderBy('trustScore', 'desc'), limit(10));
            const snap = await getDocs(q);
            setLeaderboard(snap.docs.map(d => ({ id: d.id, ...d.data() })));

            // Load Global Stats independently
            let totalUsers = 0;
            let totalMissions = 0;
            try {
                const usersSnap = await getDocs(collection(db, 'users'));
                totalUsers = usersSnap.size;
            } catch (e) { console.warn("Users fetch failed", e); }

            try {
                const reqsSnap = await getDocs(collection(db, 'requirements'));
                totalMissions = reqsSnap.size;
            } catch (e) { console.warn("Missions fetch failed", e); }

            setStats({ totalUsers, totalMissions });
        } catch (e) {
            console.error("Insights error:", e);
        }
        setLoading(false);
    };

    useEffect(() => {
        loadData();
    }, []);

    if (loading) return <div style={{ textAlign: 'center', padding: '10rem' }}><Zap size={48} className="spin" color="var(--primary)" /></div>;

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto', paddingBottom: '4rem' }}>
            <header style={{ marginBottom: '4rem', textAlign: 'center' }}>
                <div style={{ display: 'inline-flex', padding: '0.5rem 1rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px', color: 'var(--accent)', fontWeight: '800', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '0.1em' }}>
                    Campus Rankings
                </div>
                <h1 style={{ fontSize: '3.5rem', fontWeight: '900', marginBottom: '1rem', letterSpacing: '-0.04em' }} className="text-gradient">Leaderboard</h1>
                <p style={{ color: 'var(--text-dim)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>Recognizing the most helpful and active students in the Xcelerate community.</p>
            </header>

            {/* Global Stats Bar */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '4rem' }}>
                <div className="card glass" style={{ textAlign: 'center', padding: '2rem' }}>
                    <Users size={24} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
                    <h3 style={{ fontSize: '2rem', fontWeight: '900' }}>{stats.totalUsers}</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontWeight: '700', textTransform: 'uppercase' }}>Active Students</p>
                </div>
                <div className="card glass" style={{ textAlign: 'center', padding: '2rem' }}>
                    <Zap size={24} color="var(--accent)" style={{ margin: '0 auto 1rem' }} />
                    <h3 style={{ fontSize: '2rem', fontWeight: '900' }}>{stats.totalMissions}</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontWeight: '700', textTransform: 'uppercase' }}>Live Missions</p>
                </div>
                <div className="card glass" style={{ textAlign: 'center', padding: '2rem' }}>
                    <TrendingUp size={24} color="var(--secondary)" style={{ margin: '0 auto 1rem' }} />
                    <h3 style={{ fontSize: '2rem', fontWeight: '900' }}>{Math.round(stats.totalMissions * 1.5)}</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontWeight: '700', textTransform: 'uppercase' }}>Trust Gained</p>
                </div>
            </div>

            {/* Leaderboard Table */}
            <div className="card glass" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ padding: '2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Trophy size={20} color="var(--accent)" /> Top Contributors
                    </h2>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Updated Real-time</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {leaderboard.map((student, idx) => (
                        <motion.div
                            key={student.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: '1.5rem 2rem',
                                borderBottom: idx === leaderboard.length - 1 ? 'none' : '1px solid var(--border) ',
                                background: idx < 3 ? 'rgba(99, 102, 241, 0.03)' : 'transparent'
                            }}
                        >
                            <div style={{ width: '40px', fontSize: '1.2rem', fontWeight: '900', color: idx === 0 ? 'var(--accent)' : idx === 1 ? '#cbd5e1' : idx === 2 ? '#92400e' : 'var(--text-dim)' }}>
                                #{idx + 1}
                            </div>
                            <img
                                src={student.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.displayName)}`}
                                style={{ width: '44px', height: '44px', borderRadius: '12px', marginRight: '1.5rem', border: '2px solid var(--border)' }}
                            />
                            <div style={{ flex: 1 }}>
                                <h4 style={{ fontWeight: '800', fontSize: '1rem' }}>{student.displayName}</h4>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>{student.college}</p>
                            </div>
                            <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '2rem' }}>
                                <div style={{ textAlign: 'center', display: 'none', md: 'block' }} className="hide-mobile">
                                    <p style={{ fontWeight: '800', fontSize: '1.1rem', color: 'var(--secondary)' }}>{student.ratings?.quality?.good || 0}</p>
                                    <p style={{ fontSize: '0.65rem', color: 'var(--text-dim)', fontWeight: '700', textTransform: 'uppercase' }}>Good Work</p>
                                </div>
                                <div style={{ textAlign: 'center', display: 'none', md: 'block' }} className="hide-mobile">
                                    <p style={{ fontWeight: '800', fontSize: '1.1rem', color: 'var(--primary)' }}>{student.ratings?.timing?.['on-time'] || 0}</p>
                                    <p style={{ fontSize: '0.65rem', color: 'var(--text-dim)', fontWeight: '700', textTransform: 'uppercase' }}>On Time</p>
                                </div>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                        <span style={{ fontWeight: '900', fontSize: '1.25rem', color: 'var(--accent)' }}>{student.trustScore || 0}</span>
                                        <Star size={16} color="var(--accent)" fill="var(--accent)" />
                                    </div>
                                    <span style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Trust XP</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            <div style={{ marginTop: '3rem', textAlign: 'center' }}>
                <div className="glass" style={{ display: 'inline-flex', padding: '1rem 2rem', borderRadius: '20px', alignItems: 'center', gap: '1rem' }}>
                    <ShieldCheck size={24} color="var(--secondary)" />
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Complete missions to climb the leaderboard and unlock premium badges.</p>
                </div>
            </div>
            <style>{`
                @media (max-width: 768px) {
                    .hide-mobile {
                        display: none !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default Insights;

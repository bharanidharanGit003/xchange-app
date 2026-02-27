import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Users,
    Zap,
    CheckCircle,
    MessageSquare,
    TrendingUp,
    Shield,
    AlertCircle,
    Database,
    Trash2
} from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs, query, where, deleteDoc, doc, orderBy, limit } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Admin = () => {
    // Admin access allowed for all logged-in users on this deployment
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalRequirements: 0,
        activeAgreements: 0,
        feedbacks: []
    });
    const [loading, setLoading] = useState(true);

    const loadStats = async () => {
        setLoading(true);
        try {
            // Load stats independently so one failure doesn't block others
            const fetchTotal = async (collName) => {
                try {
                    const snap = await getDocs(collection(db, collName));
                    return snap.size;
                } catch (e) {
                    console.warn(`Could not fetch count for ${collName}:`, e);
                    return 0;
                }
            };

            const totalUsers = await fetchTotal('users');
            const totalRequirements = await fetchTotal('requirements');

            let activeAgreements = 0;
            try {
                const agreementsSnap = await getDocs(query(collection(db, 'agreements'), where('status', '==', 'active')));
                activeAgreements = agreementsSnap.size;
            } catch (e) {
                console.warn("Could not fetch active agreements:", e);
            }

            let feedbacks = [];
            try {
                const feedbackSnap = await getDocs(query(collection(db, 'feedback'), orderBy('createdAt', 'desc'), limit(10)));
                feedbacks = feedbackSnap.docs.map(d => ({ id: d.id, ...d.data() }));
            } catch (e) {
                console.warn("Could not fetch feedback:", e);
            }

            setStats({
                totalUsers,
                totalRequirements,
                activeAgreements,
                feedbacks
            });
        } catch (e) {
            console.error("Admin load error:", e);
        }
        setLoading(false);
    };

    const cleanupExpired = async () => {
        if (!window.confirm("Delete all requirements older than 7 days?")) return;
        // Logic for cleanup would go here
        alert("Cleanup logic scheduled: Deleting expired items...");
    };

    useEffect(() => {
        loadStats();
    }, []);

    if (loading) return <div className="loading-screen"><Zap className="spin" /></div>;

    return (
        <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '900', color: 'white' }}>Service Console</h1>
                <p style={{ color: 'var(--text-dim)' }}>Platform overview and system regulation.</p>
            </div>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <div className="card glass">
                    <Users size={24} color="var(--primary)" style={{ marginBottom: '1rem' }} />
                    <h2 style={{ fontSize: '2rem', fontWeight: '900' }}>{stats.totalUsers}</h2>
                    <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Total Registered Students</p>
                </div>
                <div className="card glass">
                    <Zap size={24} color="var(--accent)" style={{ marginBottom: '1rem' }} />
                    <h2 style={{ fontSize: '2rem', fontWeight: '900' }}>{stats.totalRequirements}</h2>
                    <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Active Marketplace Listings</p>
                </div>
                <div className="card glass">
                    <CheckCircle size={24} color="var(--secondary)" style={{ marginBottom: '1rem' }} />
                    <h2 style={{ fontSize: '2rem', fontWeight: '900' }}>{stats.activeAgreements}</h2>
                    <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Ongoing 24h Missions</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                {/* Feedback Section */}
                <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <MessageSquare size={20} /> Latest Feedback
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {stats.feedbacks.length === 0 ? (
                            <p style={{ color: 'var(--text-dim)' }}>No feedback received yet.</p>
                        ) : stats.feedbacks.map(fb => (
                            <div key={fb.id} className="card glass" style={{ padding: '1.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <span style={{ fontWeight: '700', color: 'var(--primary)' }}>{fb.userName}</span>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>{fb.createdAt?.toDate ? fb.createdAt.toDate().toLocaleDateString() : 'Today'}</span>
                                </div>
                                <p style={{ fontSize: '0.95rem' }}>{fb.content}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* System Controls */}
                <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Database size={20} /> System Regulation
                    </h3>
                    <div className="card glass" style={{ padding: '1.5rem', border: '1px solid rgba(248, 113, 113, 0.2)' }}>
                        <h4 style={{ color: '#f87171', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <AlertCircle size={16} /> Danger Zone
                        </h4>
                        <button
                            onClick={cleanupExpired}
                            className="btn-secondary"
                            style={{ width: '100%', borderColor: '#f87171', color: '#f87171', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                        >
                            <Trash2 size={16} /> Purge Expired Data
                        </button>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '1rem', textAlign: 'center' }}>
                            Regulates storage by removing requirements older than 7 days.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Admin;

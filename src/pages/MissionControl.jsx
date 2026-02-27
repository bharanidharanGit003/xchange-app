import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Package,
    Send,
    Clock,
    CheckCircle2,
    AlertCircle,
    ChevronRight,
    ExternalLink,
    Zap,
    MessageSquare,
    Gift,
    Trash2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { deleteRequirement } from '../utils/firestore';

const MissionControl = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('launched');
    const [myRequirements, setMyRequirements] = useState([]);
    const [myOffers, setMyOffers] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        if (!user) return;
        setLoading(true);
        try {
            // My Launched Missions
            const qReqs = query(
                collection(db, 'requirements'),
                where('userId', '==', user.uid)
            );
            const reqsSnap = await getDocs(qReqs);
            const myReqs = reqsSnap.docs
                .map(d => ({ id: d.id, ...d.data() }))
                .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
            setMyRequirements(myReqs);

            // My Proposed Offers
            const qOffers = query(
                collection(db, 'agreements'),
                where('providerId', '==', user.uid)
            );
            const offersSnap = await getDocs(qOffers);

            // Enrich offers with requirement titles
            const rawOffers = offersSnap.docs
                .map(d => ({ id: d.id, ...d.data() }))
                .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
            const enrichedOffers = await Promise.all(rawOffers.map(async (offer) => {
                const reqDoc = await getDocs(query(collection(db, 'requirements'), where('__name__', '==', offer.requirementId)));
                const reqData = !reqDoc.empty ? reqDoc.docs[0].data() : { title: 'Deleted Mission' };
                return { ...offer, reqTitle: reqData.title, reqReward: reqData.reward };
            }));
            setMyOffers(enrichedOffers);
        } catch (e) {
            console.error("Mission Control error:", e);
        }
        setLoading(false);
    };

    const handleDeleteMission = async (missionId) => {
        if (!window.confirm("Are you sure you want to delete this mission? This action cannot be undone and will purge it from the campus marketplace.")) return;

        try {
            await deleteRequirement(missionId);
            // Update local state to reflect deletion immediately
            setMyRequirements(prev => prev.filter(req => req.id !== missionId));
        } catch (error) {
            console.error("Error deleting mission:", error);
            alert("Failed to delete mission. Please try again.");
        }
    };

    const handleDeleteOffer = async (offerId) => {
        if (!window.confirm("Withdraw this proposal? The mission owner will no longer see your interest.")) return;

        try {
            // Reusing deleteAgreement logic (which we'll use for withdrawing offers)
            // For now, consistent with how requirements are deleted
            const { deleteAgreement } = await import('../utils/firestore');
            await deleteAgreement(offerId);
            setMyOffers(prev => prev.filter(offer => offer.id !== offerId));
        } catch (error) {
            console.error("Error withdrawing offer:", error);
        }
    };

    useEffect(() => {
        loadData();
    }, [user]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'open': return 'var(--primary)';
            case 'filled': return 'var(--primary)';
            case 'active': return 'var(--accent)';
            case 'completed': return 'var(--secondary)';
            case 'revealed': return 'var(--secondary)';
            case 'pending': return 'var(--text-dim)';
            default: return 'var(--text-dim)';
        }
    };

    if (loading) return <div style={{ textAlign: 'center', padding: '10rem' }}><Zap className="spin" color="var(--primary)" /></div>;

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto', paddingBottom: '4rem' }}>
            <header style={{ marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '900', marginBottom: '0.5rem' }} className="text-gradient">Mission Control</h1>
                <p style={{ color: 'var(--text-dim)' }}>Manage your launched missions and track your active proposals.</p>
            </header>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2.5rem', background: 'rgba(255,255,255,0.03)', padding: '0.5rem', borderRadius: '16px', width: 'fit-content' }}>
                <button
                    onClick={() => setActiveTab('launched')}
                    style={{
                        padding: '0.75rem 1.5rem',
                        borderRadius: '12px',
                        border: 'none',
                        background: activeTab === 'launched' ? 'var(--primary)' : 'transparent',
                        color: activeTab === 'launched' ? 'white' : 'var(--text-dim)',
                        fontWeight: '700',
                        cursor: 'pointer',
                        transition: '0.3s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}
                >
                    <Package size={18} /> Launched ({myRequirements.length})
                </button>
                <button
                    onClick={() => setActiveTab('proposals')}
                    style={{
                        padding: '0.75rem 1.5rem',
                        borderRadius: '12px',
                        border: 'none',
                        background: activeTab === 'proposals' ? 'var(--primary)' : 'transparent',
                        color: activeTab === 'proposals' ? 'white' : 'var(--text-dim)',
                        fontWeight: '700',
                        cursor: 'pointer',
                        transition: '0.3s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}
                >
                    <Send size={18} /> My Proposals ({myOffers.length})
                </button>
            </div>

            <motion.div layout>
                {activeTab === 'launched' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        {myRequirements.length === 0 ? (
                            <div className="card glass" style={{ textAlign: 'center', padding: '4rem' }}>
                                <Package size={48} style={{ opacity: 0.2, margin: '0 auto 1.5rem' }} />
                                <p style={{ color: 'var(--text-dim)' }}>You haven't launched any missions yet.</p>
                                <button className="btn-primary" onClick={() => navigate('/post')} style={{ marginTop: '1.5rem', marginInline: 'auto' }}>Launch First Mission</button>
                            </div>
                        ) : myRequirements.map(req => (
                            <motion.div
                                key={req.id}
                                className="card glass"
                                whileHover={{ scale: 1.01 }}
                                style={{ padding: '1.5rem 2rem', borderLeft: `4px solid ${getStatusColor(req.status)}` }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                            <span style={{ fontSize: '0.7rem', fontWeight: '800', textTransform: 'uppercase', color: getStatusColor(req.status) }}>{req.status}</span>
                                            <span style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>Launched {req.createdAt?.toDate().toLocaleDateString()}</span>
                                        </div>
                                        <h3 style={{ fontSize: '1.2rem', fontWeight: '800' }}>{req.title}</h3>
                                    </div>
                                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                                        <div style={{ color: 'var(--secondary)', fontWeight: '900', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Gift size={16} /> {req.reward}
                                        </div>
                                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                            <button
                                                onClick={() => handleDeleteMission(req.id)}
                                                style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: '0.5rem', borderRadius: '8px', transition: '0.2s' }}
                                                className="btn-hover-danger"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => navigate(`/messages`)} // Redirect to collab hub to manage
                                                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                                            >
                                                View in Hub <ChevronRight size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        {myOffers.length === 0 ? (
                            <div className="card glass" style={{ textAlign: 'center', padding: '4rem' }}>
                                <Send size={48} style={{ opacity: 0.2, margin: '0 auto 1.5rem' }} />
                                <p style={{ color: 'var(--text-dim)' }}>You haven't made any offers yet.</p>
                                <button className="btn-primary" onClick={() => navigate('/')} style={{ marginTop: '1.5rem', marginInline: 'auto' }}>Browse Missions</button>
                            </div>
                        ) : myOffers.map(offer => (
                            <motion.div
                                key={offer.id}
                                className="card glass"
                                whileHover={{ scale: 1.01 }}
                                style={{ padding: '1.5rem 2rem', borderLeft: `4px solid ${getStatusColor(offer.status)}` }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                            <span style={{ fontSize: '0.7rem', fontWeight: '800', textTransform: 'uppercase', color: getStatusColor(offer.status) }}>{offer.status}</span>
                                            <span style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>Proposed {offer.createdAt?.toDate().toLocaleDateString()}</span>
                                        </div>
                                        <h3 style={{ fontSize: '1.2rem', fontWeight: '800' }}>{offer.reqTitle}</h3>
                                    </div>
                                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                                        <div style={{ color: 'var(--secondary)', fontWeight: '900', fontSize: '1rem' }}>
                                            Reward: {offer.reqReward}
                                        </div>
                                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                            <button
                                                onClick={() => handleDeleteOffer(offer.id)}
                                                style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: '0.5rem', borderRadius: '8px', transition: '0.2s' }}
                                                className="btn-hover-danger"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => navigate(`/messages`)}
                                                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                                            >
                                                Open Chat <MessageSquare size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default MissionControl;

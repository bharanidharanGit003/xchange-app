import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, UserPlus, MessageCircle, Check, X, Shield, Users, CheckCircle2, Clock, Share2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
    getNetworkUsers,
    sendConnectionRequest,
    acceptConnectionRequest,
    rejectConnectionRequest,
    getUserProfile
} from '../utils/firestore';
import { db } from '../firebase';
import { onSnapshot, collection, query, where } from 'firebase/firestore';

const Network = () => {
    const { user } = useAuth();
    const [peers, setPeers] = useState([]);
    const [connections, setConnections] = useState([]);
    const [pendingRequests, setPendingRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [connectingId, setConnectingId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('browse'); // 'browse' or 'requests'

    useEffect(() => {
        if (!user) return;
        setLoading(true);

        // 1. Real-time Peers Listener
        const qPeers = query(collection(db, 'users'), where('networkingEnabled', '==', true));
        const unsubPeers = onSnapshot(qPeers, (snap) => {
            const networkPeers = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            setPeers(networkPeers.filter(p => p.id !== user.uid));
            setLoading(false);
        });

        // 2. Real-time Connections Listener
        const qConn1 = query(collection(db, 'connections'), where('userId1', '==', user.uid));
        const qConn2 = query(collection(db, 'connections'), where('userId2', '==', user.uid));

        const updateConnections = (snap1, snap2) => {
            const all = [
                ...snap1.docs.map(d => ({ id: d.id, ...d.data() })),
                ...snap2.docs.map(d => ({ id: d.id, ...d.data() }))
            ];
            setConnections(all);
        };

        let snap1 = { docs: [] };
        let snap2 = { docs: [] };

        const unsubConn1 = onSnapshot(qConn1, (s1) => { snap1 = s1; updateConnections(snap1, snap2); });
        const unsubConn2 = onSnapshot(qConn2, (s2) => { snap2 = s2; updateConnections(snap1, snap2); });

        // 3. Real-time Pending Requests Listener
        const qPending = query(collection(db, 'connections'), where('userId2', '==', user.uid), where('status', '==', 'pending'));
        const unsubPending = onSnapshot(qPending, async (snap) => {
            const pending = await Promise.all(
                snap.docs.map(async (d) => {
                    const data = d.data();
                    const profile = await getUserProfile(data.userId1);
                    return { id: d.id, ...data, sender: profile };
                })
            );
            setPendingRequests(pending);
        });

        return () => {
            unsubPeers();
            unsubConn1();
            unsubConn2();
            unsubPending();
        };
    }, [user.uid]);

    const handleShareInvitation = async () => {
        const shareData = {
            title: 'Join Xcelerate',
            text: 'Hey! Join me on Xcelerate, the student skill exchange platform. Connect with me on campus!',
            url: window.location.origin
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(window.location.origin);
                alert("Invitation link copied to clipboard!");
            }
        } catch (err) {
            console.error("Share failed:", err);
        }
    };

    const handleConnect = async (peerId) => {
        setConnectingId(peerId);
        try {
            await sendConnectionRequest(user.uid, peerId);
            // No need to manually loadData, listeners will handle it
        } catch (error) {
            console.error('Error:', error);
        }
        setConnectingId(null);
    };

    const handleAccept = async (id) => {
        await acceptConnectionRequest(id);
    };

    const handleReject = async (id) => {
        await rejectConnectionRequest(id);
    };

    const isConnected = (peerId) => {
        return connections.some(conn =>
            (conn.userId1 === peerId || conn.userId2 === peerId) && conn.status === 'accepted'
        );
    };

    const isPending = (peerId) => {
        return connections.some(conn =>
            (conn.userId1 === peerId || conn.userId2 === peerId) && conn.status === 'pending'
        );
    };

    const filteredPeers = peers.filter(peer => {
        const query = searchQuery.toLowerCase();
        return (
            peer.displayName?.toLowerCase().includes(query) ||
            peer.skills?.some(s => s.toLowerCase().includes(query)) ||
            peer.college?.toLowerCase().includes(query)
        );
    });

    return (
        <div className="network-page" style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <header style={{
                marginBottom: '2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: '1rem'
            }}>
                <div>
                    <h1 style={{ fontSize: 'clamp(1.75rem, 5vw, 2.5rem)', fontWeight: '900', letterSpacing: '-0.02em' }}>Peers</h1>
                    <p style={{ color: 'var(--text-dim)', fontSize: '0.95rem' }}>Build your verified campus network.</p>
                </div>
                <button
                    onClick={handleShareInvitation}
                    className="btn-secondary"
                    style={{
                        padding: '0.6rem 1.25rem',
                        fontSize: '0.85rem',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: 'rgba(99, 102, 241, 0.1)',
                        border: '1px solid var(--primary-glow)'
                    }}
                >
                    <Share2 size={16} /> Invite Friends
                </button>
            </header>

            {/* Sticky Tabs */}
            <div style={{
                display: 'flex',
                gap: '0.5rem',
                marginBottom: '2rem',
                background: 'rgba(15, 17, 21, 0.6)',
                padding: '4px',
                borderRadius: '14px',
                width: '100%',
                maxWidth: '400px',
                margin: window.innerWidth < 768 ? '0 auto 2rem auto' : '0 0 2rem 0',
                border: '1px solid var(--border)',
                backdropFilter: 'blur(10px)'
            }}>
                <button
                    onClick={() => setActiveTab('browse')}
                    style={{
                        flex: 1,
                        padding: '0.75rem',
                        borderRadius: '10px',
                        border: 'none',
                        background: activeTab === 'browse' ? 'var(--primary)' : 'transparent',
                        color: activeTab === 'browse' ? 'white' : 'var(--text-muted)',
                        fontWeight: '700',
                        fontSize: '0.85rem',
                        transition: '0.3s'
                    }}
                >
                    Browse
                </button>
                <button
                    onClick={() => setActiveTab('requests')}
                    style={{
                        flex: 1,
                        padding: '0.75rem',
                        borderRadius: '10px',
                        border: 'none',
                        background: activeTab === 'requests' ? 'var(--primary)' : 'transparent',
                        color: activeTab === 'requests' ? 'white' : 'var(--text-muted)',
                        fontWeight: '700',
                        fontSize: '0.85rem',
                        transition: '0.3s',
                        position: 'relative'
                    }}
                >
                    Requests
                    {pendingRequests.length > 0 && (
                        <span style={{
                            position: 'absolute', top: '50%', right: '12px', transform: 'translateY(-50%)',
                            background: '#ef4444', color: 'white', fontSize: '0.65rem',
                            width: '20px', height: '20px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900'
                        }}>
                            {pendingRequests.length}
                        </span>
                    )}
                </button>
            </div>

            {activeTab === 'browse' ? (
                <>
                    <div style={{ marginBottom: '2.5rem' }}>
                        <div className="glass" style={{
                            display: 'flex',
                            alignItems: 'center',
                            background: 'rgba(255, 255, 255, 0.02)',
                            padding: '0 1rem',
                            borderRadius: '16px',
                            border: '1px solid var(--border)'
                        }}>
                            <Search size={18} color="var(--primary)" style={{ opacity: 0.7 }} />
                            <input
                                className="input-field"
                                style={{ border: 'none', background: 'transparent', height: '52px', fontSize: '1rem' }}
                                placeholder="Search by skill or college..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '1.25rem' }}>
                        {loading ? (
                            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '10vh 0', color: 'var(--text-muted)' }}>
                                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity }} style={{ display: 'inline-block', marginBottom: '1rem' }}>
                                    <Clock size={32} />
                                </motion.div>
                                <p>Finding colleagues...</p>
                            </div>
                        ) : filteredPeers.length === 0 ? (
                            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem', opacity: 0.5 }}>
                                <Users size={48} style={{ margin: '0 auto 1.5rem' }} />
                                <p>No peers found.</p>
                            </div>
                        ) : filteredPeers.map((peer, idx) => {
                            const connected = isConnected(peer.id);
                            const pending = isPending(peer.id);
                            return (
                                <motion.div
                                    key={peer.id}
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.03 }}
                                    className="card glass"
                                    style={{ padding: '1.5rem', textAlign: 'center', border: '1px solid var(--border)', borderRadius: '24px' }}
                                >
                                    <img
                                        src={peer.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(peer.displayName)}`}
                                        alt=""
                                        style={{ width: '80px', height: '80px', borderRadius: '20px', marginBottom: '1rem', border: '2px solid var(--border-bright)', objectFit: 'cover' }}
                                    />
                                    <h3 style={{ fontWeight: '800', fontSize: '1.1rem', marginBottom: '0.2rem' }}>{peer.displayName}</h3>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '700', marginBottom: '1rem' }}>{peer.college}</p>

                                    <div style={{ display: 'flex', gap: '0.3rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '1.5rem', minHeight: '20px' }}>
                                        {peer.skills?.slice(0, 2).map(s => (
                                            <span key={s} className="badge badge-indigo" style={{ fontSize: '0.65rem', padding: '0.25rem 0.6rem', borderRadius: '8px' }}>{s}</span>
                                        ))}
                                    </div>

                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        {connected ? (
                                            <button className="btn-secondary" style={{ flex: 1, background: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary)', border: 'none', height: '40px', fontSize: '0.85rem' }} disabled>
                                                <CheckCircle2 size={14} /> Peer
                                            </button>
                                        ) : pending ? (
                                            <button className="btn-secondary" style={{ flex: 1, color: 'var(--text-dim)', height: '40px', fontSize: '0.85rem' }} disabled>
                                                Req Sent
                                            </button>
                                        ) : connectingId === peer.id ? (
                                            <button className="btn-primary" style={{ flex: 1, opacity: 0.7, height: '40px' }} disabled>...</button>
                                        ) : (
                                            <button
                                                className="btn-primary"
                                                style={{ flex: 1, height: '40px', fontSize: '0.85rem' }}
                                                onClick={() => handleConnect(peer.id)}
                                            >
                                                Connect
                                            </button>
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </>
            ) : (
                <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                    {pendingRequests.length === 0 ? (
                        <div className="card glass" style={{ textAlign: 'center', padding: '4rem 1.5rem', opacity: 0.4 }}>
                            <MessageCircle size={40} style={{ margin: '0 auto 1rem' }} />
                            <p>No pending requests.</p>
                        </div>
                    ) : (
                        pendingRequests.map(req => (
                            <motion.div
                                key={req.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="card glass"
                                style={{ display: 'flex', alignItems: 'center', padding: '1rem', marginBottom: '0.75rem', gap: '1rem', borderRadius: '18px' }}
                            >
                                <img src={req.sender?.photoURL} alt="" style={{ width: '48px', height: '48px', borderRadius: '12px' }} />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <h4 style={{ fontWeight: '800', fontSize: '0.95rem' }}>{req.sender?.displayName}</h4>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{req.sender?.college}</p>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button onClick={() => handleAccept(req.id)} style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--secondary)', color: 'white', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Check size={18} />
                                    </button>
                                    <button onClick={() => handleReject(req.id)} style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(248, 113, 113, 0.1)', color: '#f87171', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <X size={18} />
                                    </button>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default Network;

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search,
    Filter,
    Clock,
    Zap,
    Coffee,
    Banknote,
    ArrowRight,
    FileText,
    CheckCircle2,
    ShieldCheck,
    Send,
    Upload,
    X,
    ArrowLeft,
    User,
    Sparkles,
    Trophy,
    SquarePlus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
    getRequirements,
    getUserProfile,
    expressInterest,
    createAgreement,
    updateAgreement,
    addMessageToAgreement,
    uploadFile,
    rejectAgreement
} from '../utils/firestore';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { doc, onSnapshot, collection, query, where, getDocs } from 'firebase/firestore';

const Home = () => {
    const { user, userProfile } = useAuth();
    const navigate = useNavigate();
    const [requirements, setRequirements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedReq, setSelectedReq] = useState(null);
    const [showDemoModal, setShowDemoModal] = useState(false);
    const [workflowStep, setWorkflowStep] = useState(1);
    const [message, setMessage] = useState('');
    const [demoFile, setDemoFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [currentAgreementId, setCurrentAgreementId] = useState(null);
    const [activeAgreement, setActiveAgreement] = useState(null);
    const [currentMessages, setCurrentMessages] = useState([]);
    const [proposal, setProposal] = useState('');
    const [viewingProfile, setViewingProfile] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        if (!user) return;
        setLoading(true);

        const q = query(
            collection(db, 'requirements'),
            where('status', '==', 'open')
        );

        const unsubscribe = onSnapshot(q, async (snapshot) => {
            const reqs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            // Filter and enrich with user profiles
            const reqsWithUsers = await Promise.all(
                reqs.map(async (req) => {
                    const userDetails = await getUserProfile(req.userId);
                    return { ...req, user: userDetails };
                })
            );

            const filtered = reqsWithUsers
                .filter(req => req.userId !== user.uid)
                .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

            setRequirements(filtered);
            setLoading(false);
        }, (error) => {
            console.error("Home feed listener error:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    const calculateMatch = (req) => {
        if (!userProfile?.skills || !req.skills) return 50;
        const userSkills = userProfile.skills.map(s => s.toLowerCase());
        const reqSkills = req.skills.map(s => s.toLowerCase());
        const matchingSkills = reqSkills.filter(skill => userSkills.includes(skill));
        let score = (matchingSkills.length / reqSkills.length) * 60;
        if (userProfile.college === req.college) score += 20;
        if (userProfile.workPreference === req.type || userProfile.workPreference === 'soft') score += 20;
        return Math.min(Math.round(score), 99);
    };

    const openProposalModal = async (req) => {
        setSelectedReq(req);
        setShowDemoModal(true);

        if (req.interestedUsers?.includes(user?.uid)) {
            setWorkflowStep(2);
            const q = query(
                collection(db, 'agreements'),
                where('requirementId', '==', req.id),
                where('providerId', '==', user.uid)
            );
            const snap = await getDocs(q);
            if (!snap.empty) {
                setCurrentAgreementId(snap.docs[0].id);
            }
        } else {
            setWorkflowStep(1);
            setProposal('');
            setCurrentAgreementId(null);
        }
    };

    const sendProposal = async () => {
        if (!proposal.trim()) return;
        try {
            await expressInterest(selectedReq.id, user.uid);
            const agreementId = await createAgreement(
                selectedReq.id,
                selectedReq.userId,
                user.uid,
                proposal,
                {
                    deadline: selectedReq.deadline,
                    reward: selectedReq.reward,
                    rewardType: selectedReq.rewardType
                }
            );
            setCurrentAgreementId(agreementId);
            setWorkflowStep(2);
        } catch (error) {
            console.error('Error sending proposal:', error);
        }
    };

    useEffect(() => {
        if (!currentAgreementId) return;
        const unsubscribe = onSnapshot(doc(db, 'agreements', currentAgreementId), (doc) => {
            if (doc.exists()) {
                const data = doc.data();
                setActiveAgreement({ id: doc.id, ...data });
                setCurrentMessages(data.messages || []);
                if (data.status === 'active') setWorkflowStep(3);
            }
        });
        return () => unsubscribe();
    }, [currentAgreementId]);

    const filteredRequirements = requirements.filter(req => {
        if (req.type === 'hard' && req.college !== userProfile?.college) return false;
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            req.title.toLowerCase().includes(query) ||
            req.skills.some(skill => skill.toLowerCase().includes(query)) ||
            (req.college && req.college.toLowerCase().includes(query))
        );
    });

    return (
        <div className="home-container">
            <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass"
                style={{
                    marginBottom: '2rem',
                    padding: 'clamp(1.25rem, 5vw, 3rem)',
                    borderRadius: 'var(--radius-lg)',
                    background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%)',
                    border: '1px solid var(--border-bright)',
                    position: 'relative'
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
                    <div style={{ flex: 1, minWidth: '240px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
                            <span className="xp-badge" style={{ padding: '2px 10px', fontSize: '0.65rem' }}>Marketplace Live</span>
                        </div>
                        <h1 style={{ fontSize: 'clamp(1.5rem, 5vw, 2.5rem)', fontWeight: '900', marginBottom: '0.5rem', letterSpacing: '-0.04em' }} className="text-gradient">
                            Available Missions
                        </h1>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '450px', lineHeight: '1.4' }}>
                            Find tasks, earn trust, grow network.
                        </p>
                    </div>
                    <div style={{ textAlign: window.innerWidth < 768 ? 'left' : 'right', width: window.innerWidth < 768 ? '100%' : 'auto' }}>
                        <div className="glass" style={{ padding: '0.6rem 1.25rem', borderRadius: '14px', display: 'inline-flex', flexDirection: 'column', alignItems: window.innerWidth < 768 ? 'flex-start' : 'flex-end', border: '1px solid var(--primary-glow)' }}>
                            <span style={{ fontSize: '0.6rem', fontWeight: '800', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Reputation</span>
                            <span style={{ fontSize: '1.5rem', fontWeight: '900', color: 'var(--primary)' }}>{userProfile?.trustScore || 0} <small style={{ fontSize: '0.75rem' }}>XP</small></span>
                        </div>
                    </div>
                </div>
            </motion.header>

            {/* Sticky Search & Create */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                style={{
                    display: 'flex',
                    gap: '0.75rem',
                    marginBottom: '2rem',
                    position: 'sticky',
                    top: 'calc(80px + var(--safe-top))',
                    zIndex: 10,
                    padding: '0 0.25rem'
                }}
            >
                <div className="glass" style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    borderRadius: '16px',
                    padding: '0 1rem',
                    border: '1px solid var(--border)',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                    background: 'rgba(10, 11, 14, 0.95)'
                }}>
                    <Search size={18} color="var(--text-dim)" />
                    <input
                        type="text"
                        placeholder="Search missions..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            border: 'none',
                            padding: '1rem 0.75rem',
                            width: '100%',
                            outline: 'none',
                            fontSize: '0.95rem',
                            background: 'transparent',
                            color: 'white'
                        }}
                    />
                </div>
                <button
                    onClick={() => navigate('/post')}
                    className="btn-primary"
                    style={{ width: '56px', padding: 0, justifyContent: 'center', borderRadius: '16px', boxShadow: '0 8px 20px var(--primary-glow)' }}
                >
                    <SquarePlus size={24} />
                </button>
            </motion.div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '15vh 0' }}>
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                        style={{ color: 'var(--primary)', marginBottom: '1.5rem' }}
                    >
                        <Zap size={44} />
                    </motion.div>
                    <p style={{ color: 'var(--text-dim)', fontWeight: '700', letterSpacing: '0.05em' }}>SYNCING CAMPUS...</p>
                </div>
            ) : filteredRequirements.length === 0 ? (
                <div className="card glass" style={{ textAlign: 'center', padding: '5rem 1.5rem', border: '1px dashed var(--border)' }}>
                    <Sparkles size={56} style={{ color: 'var(--accent)', margin: '0 auto 1.5rem', opacity: 0.5 }} />
                    <h3 style={{ fontSize: '1.5rem', fontWeight: '800' }}>Quiet on the Feed</h3>
                    <p style={{ color: 'var(--text-muted)', margin: '1rem 0 2rem' }}>No active missions found. Launch your own!</p>
                    <button className="btn-primary" onClick={() => navigate('/post')} style={{ margin: '0 auto' }}>Launch Mission</button>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))', gap: '1.25rem', paddingBottom: '2rem' }}>
                    {filteredRequirements.map((req, idx) => {
                        const match = calculateMatch(req);
                        return (
                            <motion.div
                                key={req.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className={`card ${req.isFlash ? 'flash-card' : ''}`}
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '1rem',
                                    padding: '1.25rem',
                                    background: 'rgba(20, 22, 28, 0.6)',
                                    border: '1px solid var(--border)',
                                    borderRadius: '24px'
                                }}
                                onClick={() => openProposalModal(req)}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <img
                                            src={req.user?.photoURL || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(req.user?.displayName || 'U')}
                                            style={{ width: '40px', height: '40px', borderRadius: '12px', border: '1px solid var(--border-bright)' }}
                                        />
                                        <div style={{ minWidth: 0 }}>
                                            <p style={{ fontSize: '0.9rem', fontWeight: '700', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{req.user?.displayName}</p>
                                            <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{req.user?.college}</p>
                                        </div>
                                    </div>
                                    <div style={{
                                        padding: '0.35rem 0.75rem',
                                        background: match > 80 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(99, 102, 241, 0.1)',
                                        color: match > 80 ? '#10b981' : '#818cf8',
                                        borderRadius: '10px',
                                        fontSize: '0.7rem',
                                        fontWeight: '900'
                                    }}>
                                        {match}% Match
                                    </div>
                                </div>

                                <h3 style={{ fontSize: '1.1rem', fontWeight: '800', lineHeight: '1.4', color: 'white' }}>{req.title}</h3>

                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', margin: '0.25rem 0' }}>
                                    {req.skills?.slice(0, 3).map(skill => (
                                        <span key={skill} className="badge badge-indigo" style={{ fontSize: '0.6rem', padding: '0.25rem 0.6rem', borderRadius: '8px' }}>{skill}</span>
                                    ))}
                                    {req.skills?.length > 3 && <span style={{ fontSize: '0.65rem', color: 'var(--text-dim)' }}>+{req.skills.length - 3} more</span>}
                                </div>

                                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent)', fontWeight: '800' }}>
                                        {req.rewardType === 'treat' ? <Coffee size={16} /> : <Banknote size={16} />}
                                        <span style={{ fontSize: '1rem' }}>{req.reward}</span>
                                    </div>
                                    <button
                                        className={req.interestedUsers?.includes(user?.uid) ? "btn-secondary" : "btn-primary"}
                                        style={{ height: '40px', padding: '0 1.25rem', fontSize: '0.85rem', borderRadius: '12px' }}
                                    >
                                        {req.interestedUsers?.includes(user?.uid) ? 'Pending' : 'Accept'}
                                    </button>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            <AnimatePresence>
                {showDemoModal && selectedReq && (
                    <div className="modal-overlay" onClick={() => setShowDemoModal(false)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="glass"
                            style={{
                                padding: '2rem',
                                borderRadius: '28px',
                                width: '95%',
                                maxWidth: '480px',
                                position: 'relative',
                                background: 'rgba(15, 17, 21, 0.95)',
                                border: '1px solid var(--border-bright)',
                                boxShadow: '0 30px 60px rgba(0,0,0,0.8)'
                            }}
                            onClick={e => e.stopPropagation()}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <div>
                                    <h2 style={{ fontSize: '1.5rem', fontWeight: '800' }}>Submit Proposal</h2>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{selectedReq.title}</p>
                                </div>
                                <button onClick={() => setShowDemoModal(false)} style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '50%', color: 'var(--text-muted)' }}>
                                    <X size={20} />
                                </button>
                            </div>

                            <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '20px', padding: '1.5rem', marginBottom: '1.5rem' }}>
                                {workflowStep === 1 && (
                                    <div>
                                        <textarea
                                            className="input-field"
                                            placeholder="Why are you the best fit? (max 60 chars)"
                                            value={proposal}
                                            onChange={(e) => setProposal(e.target.value)}
                                            maxLength={60}
                                            style={{ minHeight: '100px', width: '100%', marginBottom: '0.5rem', resize: 'none', background: 'rgba(0,0,0,0.3)', borderRadius: '16px' }}
                                        />
                                        <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '1.5rem' }}>
                                            {proposal.length}/60
                                        </div>

                                        <button
                                            className="btn-primary"
                                            style={{ width: '100%', justifyContent: 'center', height: '56px', borderRadius: '16px' }}
                                            onClick={sendProposal}
                                            disabled={!proposal.trim()}
                                        >
                                            Send Pitch <Send size={18} />
                                        </button>
                                    </div>
                                )}

                                {workflowStep === 2 && (
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ width: '64px', height: '64px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: 'var(--secondary)' }}>
                                            <CheckCircle2 size={32} />
                                        </div>
                                        <h3 style={{ marginBottom: '0.5rem' }}>Proposal Active</h3>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Waiting for response...</p>
                                        <div className="badge badge-teal" style={{ padding: '0.5rem 1rem', textTransform: 'capitalize' }}>
                                            {activeAgreement?.status || 'Pending'}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <style>{`
                .home-container {
                    animation: fadeIn 0.6s ease-out;
                    width: 100%;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default Home;

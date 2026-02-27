import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MessageSquare,
    Coffee,
    Banknote,
    Shield,
    Send,
    CheckCircle2,
    Clock,
    ChevronRight,
    Trash2,
    UserX,
    MoreVertical,
    Zap,
    ShieldCheck,
    Search,
    Filter,
    Paperclip,
    AlertCircle,
    Info,
    ExternalLink,
    ChevronLeft,
    Star,
    ThumbsUp,
    ThumbsDown,
    Timer,
    Check,
    X
} from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import {
    getAgreementsByUser,
    addMessageToAgreement,
    updateAgreement,
    deleteAgreement,
    getUserProfile,
    completeAgreement,
    updateRequirement,
    rejectAgreement
} from '../utils/firestore';
import { db } from '../firebase';
import { doc, onSnapshot, Timestamp } from 'firebase/firestore';

const Messages = () => {
    const { user, userProfile } = useAuth();
    const [agreements, setAgreements] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(true);
    const [showActions, setShowActions] = useState(false);
    const [otherUserProfile, setOtherUserProfile] = useState(null);
    const [timeLeft, setTimeLeft] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [feedbackData, setFeedbackData] = useState({ quality: 'good', timing: 'on-time', status: 'finished' });
    const [submittingFeedback, setSubmittingFeedback] = useState(false);

    const messagesEndRef = useRef(null);

    const activeChat = agreements.find(a => a.id === selectedId);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const loadChats = async () => {
        try {
            const data = await getAgreementsByUser(user.uid);
            setAgreements(data);
        } catch (e) {
            console.error("Error loading chats:", e);
        }
        setLoading(false);
    };

    useEffect(() => {
        loadChats();
    }, [user.uid]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (!selectedId) {
            setMessages([]);
            setOtherUserProfile(null);
            return;
        }

        const unsubscribe = onSnapshot(doc(db, 'agreements', selectedId), async (d) => {
            if (d.exists()) {
                const data = { id: d.id, ...d.data() };
                setMessages(data.messages || []);
                setAgreements(prev => prev.map(a => a.id === selectedId ? data : a));

                const otherUid = data.requesterId === user.uid ? data.providerId : data.requesterId;
                try {
                    const profile = await getUserProfile(otherUid);
                    setOtherUserProfile(profile);
                } catch (e) {
                    console.error("Profile error:", e);
                }
            }
        });

        return () => unsubscribe();
    }, [selectedId]);

    const handleSend = async () => {
        if (!input.trim() || !selectedId) return;
        try {
            await addMessageToAgreement(selectedId, {
                senderId: user.uid,
                text: input,
                type: 'text',
                timestamp: Timestamp.now()
            });
            setInput('');
        } catch (e) {
            console.error("Failed to send:", e);
        }
    };

    const handleDeleteChat = async () => {
        if (!window.confirm("Delete this conversation permanently?")) return;
        try {
            await deleteAgreement(selectedId);
            setSelectedId(null);
            loadChats();
        } catch (e) {
            console.error("Delete failed:", e);
        }
    };

    const handleAcceptProposal = async () => {
        try {
            await updateAgreement(selectedId, { status: 'active' });
            const myContact = `My Contact: ${userProfile.phone || 'No phone'} | Insta: ${userProfile.socialLinks?.instagram || 'N/A'}`;
            const otherContact = `Peer Contact: ${otherUserProfile.phone || 'No phone'} | Insta: ${otherUserProfile.socialLinks?.instagram || 'N/A'}`;

            await addMessageToAgreement(selectedId, {
                senderId: 'system',
                text: `🔒 Identities revealed!\n\n${myContact}\n${otherContact}\n\nYou can now coordinate faster off-platform.`,
                type: 'system',
                timestamp: Timestamp.now()
            });

            if (activeChat.requirementId) {
                await updateRequirement(activeChat.requirementId, { status: 'filled' });
            }
        } catch (e) {
            console.error("Accept failed:", e);
        }
    };

    const handleRejectProposal = async () => {
        if (!window.confirm("Reject this proposal? The applicant will be notified and the slot will remain open.")) return;
        try {
            await rejectAgreement(selectedId, activeChat.requirementId, activeChat.providerId);
            setSelectedId(null);
            loadChats();
        } catch (e) {
            console.error("Reject failed:", e);
        }
    };

    const handleCompleteMission = async () => {
        if (activeChat.requesterId === user.uid) {
            setShowFeedbackModal(true);
        } else {
            if (!window.confirm("Mark this mission as complete?")) return;
            try {
                await completeAgreement(selectedId, activeChat.requirementId);
                alert("Completion request sent!");
                loadChats();
            } catch (e) {
                console.error("Completion error:", e);
            }
        }
    };

    const submitFeedbackAndComplete = async () => {
        setSubmittingFeedback(true);
        try {
            await completeAgreement(selectedId, activeChat.requirementId, feedbackData);
            setTimeout(() => {
                setShowFeedbackModal(false);
                alert("Mission Accomplished! XP Awarded.");
                setSelectedId(null);
                loadChats();
                setSubmittingFeedback(false);
            }, 800);
        } catch (e) {
            console.error("Feedback error:", e);
            setSubmittingFeedback(false);
        }
    };

    useEffect(() => {
        if (!activeChat || activeChat.status !== 'active' || !activeChat.deadline) return;
        const timer = setInterval(() => {
            const deadline = activeChat.deadline.toDate ? activeChat.deadline.toDate() : new Date(activeChat.deadline);
            const now = new Date();
            const diff = deadline - now;
            if (diff <= 0) {
                setTimeLeft('00:00:00');
                clearInterval(timer);
                return;
            }
            const h = Math.floor(diff / 3600000).toString().padStart(2, '0');
            const m = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
            const s = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
            setTimeLeft(`${h}:${m}:${s}`);
        }, 1000);
        return () => clearInterval(timer);
    }, [activeChat]);

    const filteredAgreements = agreements.filter(a =>
        a.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (a.requirementTitle && a.requirementTitle.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="messages-layout">
            {/* Sidebar / Chat List */}
            <div className={`chat-sidebar ${selectedId ? 'mobile-hidden' : ''}`}>
                <div className="sidebar-header">
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: 'white' }}>Inbox</h2>
                    <div className="search-box">
                        <Search size={16} color="var(--text-dim)" />
                        <input
                            type="text"
                            placeholder="Search chats..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                <div className="chat-list">
                    {loading ? (
                        <div className="status-container"><Zap size={24} className="spin" /></div>
                    ) : filteredAgreements.length === 0 ? (
                        <div className="empty-state">
                            <MessageSquare size={40} style={{ opacity: 0.1, marginBottom: '1rem' }} />
                            <p>No messages yet.</p>
                        </div>
                    ) : (
                        filteredAgreements.map(item => (
                            <div
                                key={item.id}
                                className={`chat-item ${selectedId === item.id ? 'active' : ''}`}
                                onClick={() => setSelectedId(item.id)}
                            >
                                <div className="item-meta">
                                    <div className={`status-dot ${item.status}`} />
                                    <span className="status-label">{item.status.replace('-', ' ')}</span>
                                </div>
                                <h4 className="item-title">{item.requirementTitle || 'Agreement Negotiation'}</h4>
                                <p className="item-preview">{item.lastMessage || 'Start the negotiation...'}</p>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Main Chat Window */}
            <div className={`chat-window ${!selectedId ? 'mobile-hidden' : ''}`}>
                {selectedId && activeChat ? (
                    <>
                        <div className="chat-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <button onClick={() => setSelectedId(null)} className="mobile-only back-btn">
                                    <ChevronLeft size={24} />
                                </button>
                                <div>
                                    <h3 style={{ fontSize: '1rem', fontWeight: '800' }}>
                                        {activeChat.status === 'pending' ? 'Confidential Match' : otherUserProfile?.displayName || 'Peer'}
                                    </h3>
                                    <div className="header-status">
                                        <Shield size={10} />
                                        <span>{activeChat.status === 'pending' ? 'Negotiating Terms' : 'Verified Exchange'}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="header-actions">
                                <div className="reward-tag">
                                    {activeChat.rewardType === 'treat' ? <Coffee size={14} /> : <Banknote size={14} />}
                                    <span>{activeChat.reward}</span>
                                </div>
                                <button onClick={() => setShowActions(!showActions)} className="more-btn">
                                    <MoreVertical size={20} />
                                </button>
                            </div>
                        </div>

                        <div className="messages-area">
                            {/* Contract Banner */}
                            {activeChat.status === 'pending' && activeChat.requesterId === user.uid && (
                                <div className="contract-banner">
                                    <div className="banner-info">
                                        <Zap size={20} color="var(--primary)" />
                                        <div>
                                            <p className="banner-title">Accept Proposal?</p>
                                            <p className="banner-desc">Accepting reveals your identities and contact info.</p>
                                        </div>
                                    </div>
                                    <div className="banner-buttons">
                                        <button onClick={handleRejectProposal} className="btn-secondary small">Reject</button>
                                        <button onClick={handleAcceptProposal} className="btn-primary small">Accept</button>
                                    </div>
                                </div>
                            )}

                            {/* Active Mission Timer */}
                            {(activeChat.status === 'active' || activeChat.status === 'revealed') && (
                                <div className="mission-banner">
                                    <div style={{ flex: 1 }}>
                                        <p className="timer-label"><Clock size={12} /> Deadline Tracking</p>
                                        <p className="timer-value">{timeLeft || '24:00:00'}</p>
                                    </div>
                                    <button onClick={handleCompleteMission} className="complete-btn">
                                        Done
                                    </button>
                                </div>
                            )}

                            <div className="messages-list">
                                {messages.map((msg, i) => {
                                    const isMe = msg.senderId === user.uid;
                                    const isSystem = msg.type === 'system';

                                    if (isSystem) return (
                                        <div key={i} className="system-msg">{msg.text}</div>
                                    );

                                    return (
                                        <div key={i} className={`msg-bubble ${isMe ? 'me' : 'peer'}`}>
                                            <p>{msg.text}</p>
                                            <div className="msg-time">
                                                {msg.timestamp?.toDate ? format(msg.timestamp.toDate(), 'HH:mm') : ''}
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>
                        </div>

                        <div className="chat-footer">
                            {activeChat.status === 'pending' ? (
                                <div className="negotiation-lock">
                                    <ShieldCheck size={20} />
                                    <p>Conversation locked until acceptance.</p>
                                </div>
                            ) : activeChat.status === 'chat' || activeChat.status === 'active' ? (
                                <div className="input-wrap">
                                    <input
                                        placeholder="Type your message..."
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                    />
                                    <button onClick={handleSend} disabled={!input.trim()} className="send-btn">
                                        <Send size={18} />
                                    </button>
                                </div>
                            ) : (
                                <div className="reveal-info">
                                    <AlertCircle size={18} />
                                    <p>Contact info revealed. Move to WhatsApp.</p>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="no-selection">
                        <MessageSquare size={48} />
                        <p>Select a thread to start chatting</p>
                    </div>
                )}
            </div>

            <style>{`
                .messages-layout {
                    height: calc(100vh - 100px - var(--safe-top) - var(--safe-bottom));
                    display: flex;
                    gap: 1.5rem;
                    padding-bottom: 2rem;
                }

                .chat-sidebar {
                    width: 360px;
                    background: var(--bg-surface);
                    border: 1px solid var(--border);
                    border-radius: 24px;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                }

                .sidebar-header {
                    padding: 1.5rem;
                    border-bottom: 1px solid var(--border);
                }

                .search-box {
                    margin-top: 1rem;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    background: rgba(0,0,0,0.2);
                    padding: 0.75rem 1rem;
                    border-radius: 12px;
                    border: 1px solid var(--border);
                }

                .search-box input {
                    background: transparent;
                    border: none;
                    color: white;
                    outline: none;
                    font-size: 0.9rem;
                    width: 100%;
                }

                .chat-list {
                    flex: 1;
                    overflow-y: auto;
                    padding: 1rem;
                }

                .chat-item {
                    padding: 1.25rem;
                    border-radius: 16px;
                    cursor: pointer;
                    transition: all 0.2s;
                    margin-bottom: 0.5rem;
                    border: 1px solid transparent;
                }

                .chat-item:hover { background: rgba(255,255,255,0.03); }
                .chat-item.active {
                    background: rgba(99, 102, 241, 0.1);
                    border: 1px solid var(--primary-glow);
                }

                .item-meta {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    margin-bottom: 0.5rem;
                }

                .status-dot { width: 6px; height: 6px; border-radius: 50%; }
                .status-dot.active { background: var(--secondary); }
                .status-dot.pending { background: var(--accent); }
                .status-label { font-size: 0.65rem; font-weight: 800; text-transform: uppercase; color: var(--text-dim); }

                .item-title { font-size: 0.95rem; font-weight: 700; color: white; margin-bottom: 0.25rem; }
                .item-preview { font-size: 0.8rem; color: var(--text-dim); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

                .chat-window {
                    flex: 1;
                    background: var(--bg-surface);
                    border: 1px solid var(--border);
                    border-radius: 28px;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    position: relative;
                }

                .chat-header {
                    padding: 1rem 1.5rem;
                    background: rgba(255,255,255,0.02);
                    border-bottom: 1px solid var(--border);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .header-status {
                    display: flex;
                    align-items: center;
                    gap: 0.4rem;
                    font-size: 0.7rem;
                    color: var(--text-dim);
                    margin-top: 0.2rem;
                }

                .header-actions { display: flex; align-items: center; gap: 1rem; }
                .reward-tag {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.5rem 0.75rem;
                    background: rgba(255,255,255,0.05);
                    border-radius: 10px;
                    font-size: 0.85rem;
                    font-weight: 700;
                }

                .back-btn { background: none; border: none; color: white; padding: 0; margin-right: 0.5rem; }

                .messages-area {
                    flex: 1;
                    overflow-y: auto;
                    padding: 1.5rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                    background: radial-gradient(circle at top right, rgba(99, 102, 241, 0.03), transparent 40%);
                }

                .contract-banner, .mission-banner {
                    background: rgba(99, 102, 241, 0.1);
                    border: 1px solid var(--primary-glow);
                    border-radius: 18px;
                    padding: 1.25rem;
                    margin-bottom: 1rem;
                }

                .contract-banner { display: flex; flex-direction: column; gap: 1rem; }
                .banner-info { display: flex; gap: 1rem; }
                .banner-title { font-weight: 800; color: white; }
                .banner-desc { font-size: 0.8rem; color: var(--text-dim); }
                .banner-buttons { display: flex; gap: 0.75rem; }
                .btn-primary.small, .btn-secondary.small { padding: 0.5rem 1rem; font-size: 0.85rem; height: auto; }

                .mission-banner {
                    background: rgba(16, 185, 129, 0.1);
                    border-color: rgba(16, 185, 129, 0.2);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }
                .timer-label { font-size: 0.65rem; font-weight: 800; text-transform: uppercase; color: var(--secondary); display: flex; alignItems: center; gap: 4px; }
                .timer-value { font-size: 1.25rem; font-weight: 900; color: white; margin-top: 2px; }
                .complete-btn { background: var(--secondary); color: white; border: none; padding: 0.6rem 1.25rem; borderRadius: 12px; font-weight: 700; cursor: pointer; }

                .msg-bubble { 
                    max-width: 80%;
                    padding: 0.9rem 1.25rem;
                    border-radius: 18px;
                    font-size: 0.95rem;
                    line-height: 1.4;
                    position: relative;
                }
                .msg-bubble.me {
                    align-self: flex-end;
                    background: var(--primary);
                    color: white;
                    border-bottom-right-radius: 4px;
                }
                .msg-bubble.peer {
                    align-self: flex-start;
                    background: rgba(255,255,255,0.05);
                    color: white;
                    border-bottom-left-radius: 4px;
                    border: 1px solid var(--border);
                }
                .msg-time { font-size: 0.65rem; opacity: 0.5; margin-top: 0.4rem; text-align: right; }

                .system-msg { align-self: center; font-size: 0.75rem; color: var(--text-dim); padding: 0.5rem 1rem; background: rgba(0,0,0,0.2); border-radius: 20px; text-align: center; }

                .chat-footer { padding: 1rem 1.5rem; border-top: 1px solid var(--border); }
                .input-wrap { display: flex; gap: 0.75rem; }
                .input-wrap input { flex: 1; background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: 12px; padding: 0.75rem 1rem; color: white; outline: none; }
                .send-btn { width: 44px; height: 44px; border-radius: 12px; background: var(--primary); border: none; color: white; display: flex; alignItems: center; justifyContent: center; cursor: pointer; }
                .send-btn:disabled { opacity: 0.5; }

                .negotiation-lock, .reveal-info { 
                    display: flex; align-items: center; justify-content: center; gap: 0.75rem; padding: 0.75rem; background: rgba(0,0,0,0.2); border-radius: 12px; font-size: 0.85rem; color: var(--text-dim);
                }

                .no-selection { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--text-dim); opacity: 0.5; gap: 1rem; }

                @media (max-width: 768px) {
                    .messages-layout { height: calc(100vh - 80px - var(--safe-top)); padding-bottom: 0; }
                    .chat-sidebar { width: 100%; border: none; border-radius: 0; }
                    .chat-window { width: 100%; border: none; border-radius: 0; position: fixed; inset: 0; z-index: 1001; }
                    .mobile-hidden { display: none !important; }
                    .mobile-only { display: flex !important; }
                }
            `}</style>

            {/* Feedback Modal */}
            <AnimatePresence>
                {showFeedbackModal && (
                    <div className="modal-overlay" style={{ zIndex: 2000 }} onClick={() => setShowFeedbackModal(false)}>
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="card glass"
                            style={{ padding: '2rem', width: '92%', maxWidth: '420px', borderRadius: '28px' }}
                            onClick={e => e.stopPropagation()}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: '900' }}>Rate Mission</h2>
                                <button onClick={() => setShowFeedbackModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-dim)' }}><X size={20} /></button>
                            </div>

                            <div style={{ display: 'grid', gap: '1.5rem' }}>
                                <div>
                                    <p style={{ fontSize: '0.8rem', fontWeight: '800', marginBottom: '0.75rem', color: 'var(--text-muted)' }}>Work Quality</p>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                        <button onClick={() => setFeedbackData({ ...feedbackData, quality: 'good' })} className={`btn-secondary small ${feedbackData.quality === 'good' ? 'active-green' : ''}`}>Good</button>
                                        <button onClick={() => setFeedbackData({ ...feedbackData, quality: 'poor' })} className={`btn-secondary small ${feedbackData.quality === 'poor' ? 'active-red' : ''}`}>Poor</button>
                                    </div>
                                </div>

                                <div>
                                    <p style={{ fontSize: '0.8rem', fontWeight: '800', marginBottom: '0.75rem', color: 'var(--text-muted)' }}>Timeliness</p>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                        <button onClick={() => setFeedbackData({ ...feedbackData, timing: 'on-time' })} className={`btn-secondary small ${feedbackData.timing === 'on-time' ? 'active-green' : ''}`}>On Time</button>
                                        <button onClick={() => setFeedbackData({ ...feedbackData, timing: 'delayed' })} className={`btn-secondary small ${feedbackData.timing === 'delayed' ? 'active-red' : ''}`}>Delayed</button>
                                    </div>
                                </div>
                                <button
                                    className="btn-primary"
                                    style={{ height: '56px', borderRadius: '16px', marginTop: '1rem' }}
                                    onClick={submitFeedbackAndComplete}
                                    disabled={submittingFeedback}
                                >
                                    {submittingFeedback ? 'Processing...' : 'Complete & Award XP'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
            <style>{`
                .active-green { background: var(--secondary) !important; color: white !important; }
                .active-red { background: #ef4444 !important; color: white !important; }
            `}</style>
        </div>
    );
};

export default Messages;

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import {
    ShieldCheck,
    Plus,
    FileCheck,
    Award,
    MessageSquare,
    Linkedin,
    Github,
    Globe,
    Instagram,
    Users,
    Save,
    Edit2,
    X,
    Trophy,
    ExternalLink,
    Zap,
    TrendingUp,
    LogOut,
    AlertCircle,
    Clock,
    Share2
} from 'lucide-react';
import { updateUserProfile, getSkillProofs, addSkillProof, uploadFile } from '../utils/firestore';
import { TOP_TN_COLLEGES } from '../utils/colleges';
import { Phone } from 'lucide-react';

const Profile = () => {
    const { user, userProfile, refreshProfile, logout } = useAuth();
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);
    const [isNetworkingEnabled, setIsNetworkingEnabled] = useState(false);
    const [skillProofs, setSkillProofs] = useState([]);
    const [showProofModal, setShowProofModal] = useState(false);
    const [proofData, setProofData] = useState({ title: '', type: 'PDF', url: '' });
    const [proofFile, setProofFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [networkCount, setNetworkCount] = useState(0);

    const [editData, setEditData] = useState({
        college: '',
        department: '',
        year: '',
        phone: '',
        skills: [],
        bio: '',
        socialLinks: { instagram: '', linkedin: '', github: '', portfolio: '' }
    });

    const [skillInput, setSkillInput] = useState('');

    useEffect(() => {
        if (userProfile) {
            setEditData({
                college: userProfile.college || '',
                department: userProfile.department || '',
                year: userProfile.year || '',
                phone: userProfile.phone || '',
                skills: userProfile.skills || [],
                bio: userProfile.bio || '',
                socialLinks: userProfile.socialLinks || { instagram: '', linkedin: '', github: '', portfolio: '' }
            });
            setIsNetworkingEnabled(userProfile.networkingEnabled || false);
            loadSkillProofs();
        }
    }, [userProfile]);

    useEffect(() => {
        if (!user) return;

        const q1 = query(collection(db, 'connections'), where('userId1', '==', user.uid), where('status', '==', 'accepted'));
        const q2 = query(collection(db, 'connections'), where('userId2', '==', user.uid), where('status', '==', 'accepted'));

        let count1 = 0;
        let count2 = 0;

        const unsub1 = onSnapshot(q1, (snap) => {
            count1 = snap.size;
            setNetworkCount(count1 + count2);
        });

        const unsub2 = onSnapshot(q2, (snap) => {
            count2 = snap.size;
            setNetworkCount(count1 + count2);
        });

        return () => {
            unsub1();
            unsub2();
        };
    }, [user]);

    const loadSkillProofs = async () => {
        if (user) {
            try {
                const proofs = await getSkillProofs(user.uid);
                setSkillProofs(proofs);
            } catch (error) {
                console.error("Failed to load skill proofs:", error);
            }
        }
    };

    const handleSave = async () => {
        try {
            await updateUserProfile(user.uid, editData);
            await refreshProfile();
            setIsEditing(false);
        } catch (error) {
            console.error('Error updating profile:', error);
        }
    };

    const toggleNetworking = async () => {
        const newValue = !isNetworkingEnabled;
        setIsNetworkingEnabled(newValue);
        try {
            await updateUserProfile(user.uid, { networkingEnabled: newValue });
            await refreshProfile();
        } catch (error) {
            console.error('Error toggling networking:', error);
        }
    };

    const addSkill = () => {
        if (skillInput.trim() && !editData.skills.includes(skillInput.trim())) {
            setEditData({
                ...editData,
                skills: [...editData.skills, skillInput.trim()]
            });
            setSkillInput('');
        }
    };

    const removeSkill = (skill) => {
        setEditData({
            ...editData,
            skills: editData.skills.filter(s => s !== skill)
        });
    };

    const handleAddProof = async () => {
        if (!proofData.title) return;
        setUploading(true);
        try {
            let url = proofData.url;
            if (proofFile) {
                url = await uploadFile(proofFile, `proofs/${user.uid}`);
            }
            await addSkillProof(user.uid, { ...proofData, url });
            await loadSkillProofs();
            setShowProofModal(false);
            setProofData({ title: '', type: 'PDF', url: '' });
            setProofFile(null);
        } catch (error) {
            console.error('Error adding proof:', error);
        }
        setUploading(false);
    };

    const handleShareProfile = async () => {
        const shareData = {
            title: `${user?.displayName}'s Profile on Xcelerate`,
            text: `Check out my verified student profile on Xcelerate!`,
            url: window.location.origin
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(window.location.origin);
                alert("Profile link copied to clipboard!");
            }
        } catch (err) {
            console.error("Share failed:", err);
        }
    };

    return (
        <div className="profile-page" style={{ maxWidth: '1200px', margin: '0 auto' }}>
            {/* Header / Profile Hero */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card glass"
                style={{ padding: 'clamp(1.5rem, 5vw, 3.5rem)', marginBottom: '2rem', position: 'relative', overflow: 'hidden' }}
            >
                {/* Accent Background Orbs */}
                <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '300px', height: '300px', background: 'radial-gradient(circle, var(--primary-glow) 0%, transparent 70%)', zIndex: 0 }} />

                <div style={{ position: 'relative', zIndex: 1, display: 'flex', gap: '3rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
                    <div style={{ position: 'relative' }}>
                        <img
                            src={user?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.displayName || 'User')}&size=160`}
                            alt="Profile"
                            style={{ width: 'clamp(120px, 30vw, 160px)', height: 'clamp(120px, 30vw, 160px)', borderRadius: '32px', objectFit: 'cover', border: '4px solid var(--border-bright)', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}
                        />
                        <div style={{ position: 'absolute', bottom: '10px', right: '10px', background: 'var(--secondary)', color: 'white', padding: '0.4rem', borderRadius: '50%', border: '4px solid var(--bg-surface)' }}>
                            <ShieldCheck size={20} />
                        </div>
                    </div>

                    <div style={{ flex: 1, minWidth: '280px', textAlign: window.innerWidth < 768 ? 'center' : 'left' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                                <div style={{ flex: '1 1 auto' }}>
                                    <h1 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)', fontWeight: '900', marginBottom: '0.25rem', letterSpacing: '-0.02em' }}>{user?.displayName}</h1>
                                    {isEditing ? (
                                        <div style={{ display: 'grid', gap: '0.75rem', marginTop: '1rem', maxWidth: '400px', margin: window.innerWidth < 768 ? '0 auto' : '0' }}>
                                            <select
                                                className="input-field"
                                                value={editData.college}
                                                onChange={(e) => setEditData({ ...editData, college: e.target.value })}
                                                style={{ background: 'rgba(0,0,0,0.2)', width: '100%', height: '48px' }}
                                            >
                                                <option value="">Select College</option>
                                                {TOP_TN_COLLEGES.map(c => (
                                                    <option key={c} value={c}>{c}</option>
                                                ))}
                                            </select>
                                            <input
                                                className="input-field"
                                                placeholder="Phone (for auto-contact)"
                                                value={editData.phone}
                                                onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                                                style={{ height: '48px' }}
                                            />
                                        </div>
                                    ) : (
                                        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', fontWeight: '500' }}>
                                            {editData.department || 'Department Student'} @ {editData.college || 'University'}
                                        </p>
                                    )}
                                </div>
                                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center', width: window.innerWidth < 768 ? '100%' : 'auto' }}>
                                    {isEditing ? (
                                        <button className="btn-primary" onClick={handleSave} style={{ background: 'var(--secondary)', height: '44px' }}>
                                            <Save size={18} /> Save
                                        </button>
                                    ) : (
                                        <button className="btn-secondary" onClick={() => setIsEditing(true)} style={{ height: '44px' }}>
                                            <Edit2 size={18} /> Edit
                                        </button>
                                    )}
                                    <button className="btn-secondary" onClick={handleShareProfile} style={{ height: '44px', color: 'var(--primary)', borderColor: 'var(--primary-glow)' }}>
                                        <Share2 size={18} /> Share
                                    </button>
                                    <button className="btn-secondary" onClick={logout} style={{ color: '#f87171', borderColor: 'rgba(248, 113, 113, 0.2)', height: '44px' }}>
                                        <LogOut size={18} /> Exit
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: 'clamp(1rem, 5vw, 3rem)', justifyContent: window.innerWidth < 768 ? 'center' : 'flex-start', marginBottom: '2rem' }}>
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: '0.65rem', color: 'var(--text-dim)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>Trust</p>
                                <p style={{ fontWeight: '900', fontSize: '1.5rem', color: 'white' }}>{userProfile?.trustScore || 0}</p>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: '0.65rem', color: 'var(--text-dim)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>Works</p>
                                <p style={{ fontWeight: '900', fontSize: '1.5rem', color: 'white' }}>{userProfile?.completedWorks || 0}</p>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: '0.65rem', color: 'var(--text-dim)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>Peers</p>
                                <p style={{ fontWeight: '900', fontSize: '1.5rem', color: 'white' }}>{networkCount}</p>
                            </div>
                            <div style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/wallet')}>
                                <p style={{ fontSize: '0.65rem', color: '#10b981', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>Earnings</p>
                                <p style={{ fontWeight: '900', fontSize: '1.5rem', color: '#10b981' }}>₹{userProfile?.walletBalance || 0}</p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', justifyContent: window.innerWidth < 768 ? 'center' : 'flex-start' }}>
                            {editData.skills.map(skill => (
                                <span key={skill} className="badge badge-indigo" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', borderRadius: '12px' }}>
                                    {skill}
                                    {isEditing && <X size={14} style={{ marginLeft: '0.5rem', cursor: 'pointer' }} onClick={() => removeSkill(skill)} />}
                                </span>
                            ))}
                            {isEditing && (
                                <input
                                    className="input-field"
                                    placeholder="+ Skill"
                                    value={skillInput}
                                    onChange={(e) => setSkillInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                                    style={{ width: '100px', padding: '0.25rem 0.75rem', fontSize: '0.85rem', height: '36px' }}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Trust Grid Section */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} style={{ marginBottom: '2.5rem' }}>
                <div className="card glass" style={{ padding: '1.75rem', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-bright)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <ShieldCheck size={22} color="var(--primary)" /> Campus Trust Grid
                        </h3>
                        <span style={{ fontSize: '0.65rem', color: 'var(--text-dim)', fontWeight: '800', background: 'rgba(255,255,255,0.05)', padding: '0.4rem 0.8rem', borderRadius: '8px' }}>UNALTERABLE RECORD</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
                        {/* Quality Grid */}
                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: '20px', border: '1px solid var(--border)' }}>
                            <p style={{ fontSize: '0.65rem', fontWeight: '800', color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '0.08em' }}>Work Quality</p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.9rem', color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Trophy size={14} /> Good Work</span>
                                    <span style={{ fontWeight: '900', fontSize: '1.1rem' }}>{userProfile?.ratings?.quality?.good || 0}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.9rem', color: '#f87171', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><AlertCircle size={14} /> Poor Work</span>
                                    <span style={{ fontWeight: '900', fontSize: '1.1rem', color: 'var(--text-dim)' }}>{userProfile?.ratings?.quality?.poor || 0}</span>
                                </div>
                            </div>
                        </div>

                        {/* Timing Grid */}
                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: '20px', border: '1px solid var(--border)' }}>
                            <p style={{ fontSize: '0.65rem', fontWeight: '800', color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '0.08em' }}>Timeliness</p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.9rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><TrendingUp size={14} /> On Time</span>
                                    <span style={{ fontWeight: '900', fontSize: '1.1rem' }}>{userProfile?.ratings?.timing?.['on-time'] || 0}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.9rem', color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Clock size={14} /> Delayed</span>
                                    <span style={{ fontWeight: '900', fontSize: '1.1rem', color: 'var(--text-dim)' }}>{userProfile?.ratings?.timing?.delayed || 0}</span>
                                </div>
                            </div>
                        </div>

                        {/* Status Grid */}
                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: '20px', border: '1px solid var(--border)' }}>
                            <p style={{ fontSize: '0.65rem', fontWeight: '800', color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '0.08em' }}>Commitment</p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.9rem', color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Award size={14} /> Finished</span>
                                    <span style={{ fontWeight: '900', fontSize: '1.1rem' }}>{userProfile?.ratings?.status?.finished || 0}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.9rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><X size={14} /> Ignored</span>
                                    <span style={{ fontWeight: '900', fontSize: '1.1rem', color: 'var(--text-dim)' }}>{userProfile?.ratings?.status?.ignored || 0}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>


            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '2rem' }}>
                {/* About & Socials */}
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
                    <div className="card" style={{ height: '100%' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <Zap size={20} color="var(--primary)" /> About Me
                        </h3>
                        {isEditing ? (
                            <textarea
                                className="input-field"
                                placeholder="Your bio..."
                                rows="4"
                                style={{ width: '100%', marginBottom: '2rem' }}
                                value={editData.bio}
                                onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                            />
                        ) : (
                            <p style={{ color: 'var(--text-muted)', lineHeight: '1.8', marginBottom: '2rem', fontSize: '1.05rem' }}>
                                {editData.bio || "No bio added yet. Tell your peers what you're passionate about!"}
                            </p>
                        )}

                        <h4 style={{ fontSize: '0.9rem', fontWeight: '800', color: 'var(--text-dim)', marginBottom: '1rem', textTransform: 'uppercase' }}>Connect</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <a href={`https://github.com/${editData.socialLinks.github}`} target="_blank" className="btn-secondary" style={{ padding: '0.75rem', justifyContent: 'center' }}>
                                <Github size={18} /> GitHub
                            </a>
                            <a href={editData.socialLinks.linkedin} target="_blank" className="btn-secondary" style={{ padding: '0.75rem', justifyContent: 'center' }}>
                                <Linkedin size={18} /> LinkedIn
                            </a>
                        </div>
                    </div>
                </motion.div>

                {/* Proof of Work */}
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                    <div className="card" style={{ height: '100%' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <Award size={20} color="var(--secondary)" /> Proof of Work
                            </h3>
                            <button className="badge badge-teal" style={{ cursor: 'pointer', border: 'none' }} onClick={() => setShowProofModal(true)}>
                                <Plus size={14} /> Add
                            </button>
                        </div>

                        <div style={{ display: 'grid', gap: '1rem' }}>
                            {skillProofs.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '3rem', border: '2px dashed var(--border)', borderRadius: '16px' }}>
                                    <FileCheck size={32} color="var(--text-dim)" style={{ marginBottom: '1rem', opacity: 0.5 }} />
                                    <p style={{ fontSize: '0.9rem', color: 'var(--text-dim)' }}>Build trust by showcasing your projects or certifications.</p>
                                </div>
                            ) : (
                                skillProofs.map(proof => (
                                    <div key={proof.id} className="glass" style={{ padding: '1.25rem', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--border)' }}>
                                        <div>
                                            <h4 style={{ fontWeight: '700', fontSize: '1rem', color: 'white' }}>{proof.title}</h4>
                                            <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{proof.type}</p>
                                        </div>
                                        <a href={proof.url} target="_blank" style={{ color: 'var(--primary)', padding: '0.5rem', borderRadius: '10px', background: 'rgba(99, 102, 241, 0.1)' }}>
                                            <ExternalLink size={18} />
                                        </a>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Proof Modal */}
            <AnimatePresence>
                {showProofModal && (
                    <div className="modal-overlay" onClick={() => setShowProofModal(false)}>
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="glass"
                            style={{ padding: '3rem', borderRadius: '28px', width: '90%', maxWidth: '480px', border: '1px solid var(--border-bright)' }}
                            onClick={e => e.stopPropagation()}
                        >
                            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '2rem' }}>Add Skill Proof</h2>
                            <div style={{ display: 'grid', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', fontWeight: '700', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Project Title</label>
                                    <input className="input-field" placeholder="e.g. Weather App" value={proofData.title} onChange={e => setProofData({ ...proofData, title: e.target.value })} />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <button className="btn-secondary" style={{ height: '56px', background: proofFile ? 'var(--secondary)' : '', color: proofFile ? 'white' : '' }} onClick={() => document.getElementById('proof-file').click()}>
                                        <Plus size={18} /> {proofFile ? 'File Added' : 'Upload PDF'}
                                    </button>
                                    <input type="file" id="proof-file" hidden onChange={e => setProofFile(e.target.files[0])} />
                                    <button className="btn-primary" style={{ height: '56px' }} onClick={handleAddProof} disabled={uploading}>
                                        {uploading ? 'Adding...' : 'Confirm'}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <style>{`
                .profile-page input.input-field {
                    background: rgba(0,0,0,0.2) !important;
                }
            `}</style>

            {/* Verified Xcelerate History (The Digital Resume) */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ marginTop: '2.5rem' }}>
                <div className="card" style={{ background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(16, 185, 129, 0.03) 100%)', border: '1px solid var(--primary-glow)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                        <div>
                            <h3 style={{ fontSize: '1.75rem', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '0.75rem' }} className="text-gradient">
                                <ShieldCheck size={28} color="var(--primary)" /> Verified Mission Portfolio
                            </h3>
                            <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', marginTop: '0.25rem' }}>Tamper-proof record of your campus contributions.</p>
                        </div>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                            Platform Authenticated
                        </span>
                    </div>

                    {!userProfile?.verifiedHistory || userProfile.verifiedHistory.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '5rem', opacity: 0.4 }}>
                            <TrendingUp size={56} style={{ margin: '0 auto 1.5rem', color: 'var(--text-dim)' }} />
                            <h4 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'white' }}>No Verified Missions</h4>
                            <p style={{ fontSize: '0.95rem', color: 'var(--text-dim)', marginTop: '0.5rem' }}>Complete your first collaborative mission to start your portfolio.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                            {userProfile.verifiedHistory.map((history, i) => (
                                <motion.div
                                    key={i}
                                    whileHover={{ y: -5 }}
                                    className="glass"
                                    style={{ padding: '2rem', borderRadius: '24px', border: '1px solid var(--border-bright)', position: 'relative', overflow: 'hidden' }}
                                >
                                    <div style={{ position: 'absolute', top: 0, right: 0, width: '40px', height: '40px', background: 'var(--primary-glow)', filter: 'blur(25px)', opacity: 0.2 }} />

                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                                        <div style={{ padding: '4px 12px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary)', borderRadius: '10px', fontSize: '0.75rem', fontWeight: '900', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                                            +{history.xpEarned} XP
                                        </div>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: '600' }}>
                                            {history.completedAt?.toDate ? history.completedAt.toDate().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Verified Recently'}
                                        </span>
                                    </div>
                                    <h4 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '1.25rem', color: 'white', lineHeight: '1.4' }}>{history.title}</h4>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                        {history.skills?.map(s => (
                                            <span key={s} className="badge badge-indigo" style={{ fontSize: '0.7rem', padding: '0.4rem 0.8rem', borderRadius: '8px' }}>
                                                {s}
                                            </span>
                                        ))}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default Profile;

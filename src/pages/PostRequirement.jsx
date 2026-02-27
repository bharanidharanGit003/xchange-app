import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileText,
    MapPin,
    Calendar,
    Clock,
    Coffee,
    Banknote,
    Gift,
    CheckCircle2,
    ChevronRight,
    Users,
    ChevronLeft,
    Sparkles,
    Zap,
    X,
    SquarePlus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createRequirement } from '../utils/firestore';
import { Timestamp } from 'firebase/firestore';

const PostRequirement = () => {
    const { user, userProfile } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        type: 'soft',
        rewardType: 'treat',
        reward: '',
        deadlineDate: '',
        deadlineTime: '',
        collaboration: 'solo',
        skills: [],
        isFlash: false
    });

    const [skillInput, setSkillInput] = useState('');
    const [step, setStep] = useState(1);
    const [submitting, setSubmitting] = useState(false);

    const addSkill = () => {
        if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
            setFormData({
                ...formData,
                skills: [...formData.skills, skillInput.trim()]
            });
            setSkillInput('');
        }
    };

    const removeSkill = (skill) => {
        setFormData({
            ...formData,
            skills: formData.skills.filter(s => s !== skill)
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (step < 2) {
            setStep(2);
            return;
        }

        setSubmitting(true);
        try {
            if (!user) {
                throw new Error("You must be logged in to post a mission.");
            }

            if (!formData.reward || !formData.deadlineDate || !formData.deadlineTime) {
                throw new Error("Missing reward or deadline. Please go back and check.");
            }

            const deadlineDateTime = new Date(`${formData.deadlineDate}T${formData.deadlineTime}`);
            if (isNaN(deadlineDateTime.getTime())) {
                throw new Error("Invalid date or time format.");
            }

            console.log("Submitting mission data...", formData);

            await createRequirement(user.uid, {
                title: formData.title,
                description: formData.description || '',
                type: formData.type || 'soft',
                rewardType: formData.rewardType || 'treat',
                reward: formData.reward,
                deadline: Timestamp.fromDate(deadlineDateTime),
                skills: formData.skills || [],
                college: userProfile?.college || '',
                collaboration: formData.collaboration || 'solo',
                isFlash: formData.isFlash || false
            });

            console.log("Mission launched successfully!");
            setStep(3);
            setTimeout(() => navigate('/'), 2000);
        } catch (error) {
            console.error('Error posting requirement:', error);
            alert(`Launch Error: ${error.message}`);
        } finally {
            setSubmitting(false);
        }
    };

    const steps = [
        { id: 1, title: 'Details', icon: <FileText size={16} /> },
        { id: 2, title: 'Rewards', icon: <Gift size={16} /> },
        { id: 3, title: 'Finalize', icon: <CheckCircle2 size={16} /> }
    ];

    return (
        <div className="post-container" style={{ maxWidth: '800px', margin: '0 auto', paddingBottom: '2rem' }}>
            <header style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
                <div style={{ display: 'inline-flex', padding: '0.4rem 0.8rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '10px', color: 'var(--primary)', fontWeight: '800', fontSize: '0.65rem', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '0.08em' }}>
                    New Mission
                </div>
                <h1 style={{ fontSize: 'clamp(2rem, 6vw, 2.75rem)', fontWeight: '900', marginBottom: '0.75rem', letterSpacing: '-0.04em' }} className="text-gradient">Launch Mission</h1>
                <p style={{ color: 'var(--text-dim)', fontSize: '0.95rem', maxWidth: '400px', margin: '0 auto' }}>Find the perfect collaborator on campus.</p>

                {/* Step Indicator */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: 'clamp(1.5rem, 8vw, 4rem)', marginTop: '2rem', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '16px', left: '25%', right: '25%', height: '1.5px', background: 'var(--border)', zIndex: 0 }} />
                    {steps.map(s => (
                        <div key={s.id} style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
                            <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                background: step >= s.id ? 'var(--primary)' : 'var(--bg-subtle)',
                                color: step >= s.id ? 'white' : 'var(--text-dim)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: `3px solid var(--bg-deep)`,
                                transition: 'all 0.3s'
                            }}>
                                {s.icon}
                            </div>
                            <span style={{ fontSize: '0.65rem', fontWeight: '700', color: step >= s.id ? 'var(--text-main)' : 'var(--text-dim)' }}>{s.title}</span>
                        </div>
                    ))}
                </div>
            </header>

            {step < 3 && (
                <motion.div
                    layout
                    className="card glass"
                    style={{ padding: 'clamp(1.5rem, 5vw, 3rem)', border: '1px solid var(--border-bright)', boxShadow: 'var(--shadow-lg)' }}
                >
                    <form onSubmit={handleSubmit}>
                        {step === 1 && (
                            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                                <div style={{ marginBottom: '2rem' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '800', marginBottom: '1rem', color: 'var(--text-main)', fontSize: '0.9rem' }}>
                                        <Sparkles size={16} color="var(--primary)" /> Mission Title
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. PPT Design for Cyber Security"
                                        className="input-field"
                                        style={{ height: '56px', fontSize: '1rem', background: 'rgba(255,255,255,0.02)' }}
                                        required
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    />
                                </div>

                                <div style={{ marginBottom: '2rem' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '800', marginBottom: '1rem', color: 'var(--text-main)', fontSize: '0.9rem' }}>
                                        <FileText size={16} color="var(--primary)" /> Context / Details
                                    </label>
                                    <textarea
                                        placeholder="Explain the scope of work..."
                                        className="input-field"
                                        rows="4"
                                        style={{ minHeight: '120px', padding: '1.25rem', lineHeight: '1.5', fontSize: '0.95rem', background: 'rgba(255,255,255,0.02)' }}
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    />
                                </div>

                                <div style={{ marginBottom: '2rem' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '800', marginBottom: '1rem', color: 'var(--text-main)', fontSize: '0.9rem' }}>
                                        <Zap size={16} color="var(--primary)" /> Skills Needed
                                    </label>
                                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                                        <AnimatePresence>
                                            {formData.skills.map(skill => (
                                                <motion.span
                                                    key={skill}
                                                    initial={{ scale: 0.8, opacity: 0 }}
                                                    animate={{ scale: 1, opacity: 1 }}
                                                    exit={{ scale: 0.8, opacity: 0 }}
                                                    className="badge badge-indigo"
                                                    style={{ padding: '0.4rem 0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', borderRadius: '10px' }}
                                                    onClick={() => removeSkill(skill)}
                                                >
                                                    {skill} <X size={12} />
                                                </motion.span>
                                            ))}
                                        </AnimatePresence>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                                        <input
                                            type="text"
                                            placeholder="e.g. Photoshop, Writing"
                                            className="input-field"
                                            style={{ flex: 1, height: '52px', background: 'rgba(255,255,255,0.02)' }}
                                            value={skillInput}
                                            onChange={(e) => setSkillInput(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                                        />
                                        <button
                                            type="button"
                                            onClick={addSkill}
                                            disabled={!skillInput.trim()}
                                            style={{
                                                width: '52px',
                                                height: '52px',
                                                borderRadius: '12px',
                                                background: skillInput.trim() ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                                border: 'none',
                                                color: 'white',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                cursor: 'pointer',
                                                transition: '0.3s'
                                            }}
                                        >
                                            <SquarePlus size={20} />
                                        </button>
                                    </div>
                                    <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '0.5rem' }}>
                                        Press Enter or click + to add at least one skill.
                                    </p>
                                </div>

                                <div style={{ marginBottom: '2.5rem' }}>
                                    <label style={{ display: 'block', fontWeight: '800', marginBottom: '1rem', fontSize: '0.9rem' }}>Collaboration Type</label>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, type: 'soft' })}
                                            style={{
                                                padding: '1.25rem',
                                                borderRadius: '16px',
                                                border: '1px solid',
                                                borderColor: formData.type === 'soft' ? 'var(--primary)' : 'var(--border)',
                                                background: formData.type === 'soft' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(255,255,255,0.02)',
                                                color: formData.type === 'soft' ? 'white' : 'var(--text-muted)',
                                                transition: 'all 0.3s'
                                            }}
                                        >
                                            <FileText size={20} style={{ marginBottom: '0.5rem' }} />
                                            <div style={{ fontWeight: '800', fontSize: '0.95rem' }}>Soft Copy</div>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, type: 'hard' })}
                                            style={{
                                                padding: '1.25rem',
                                                borderRadius: '16px',
                                                border: '1px solid',
                                                borderColor: formData.type === 'hard' ? 'var(--primary)' : 'var(--border)',
                                                background: formData.type === 'hard' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(255,255,255,0.02)',
                                                color: formData.type === 'hard' ? 'white' : 'var(--text-muted)',
                                                transition: 'all 0.3s'
                                            }}
                                        >
                                            <MapPin size={20} style={{ marginBottom: '0.5rem' }} />
                                            <div style={{ fontWeight: '800', fontSize: '0.95rem' }}>Physical</div>
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    className="btn-primary"
                                    style={{
                                        width: '100%',
                                        justifyContent: 'center',
                                        height: '56px',
                                        borderRadius: '16px',
                                        background: (!formData.title || formData.skills.length === 0) ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, var(--primary) 0%, #4338ca 100%)',
                                        color: (!formData.title || formData.skills.length === 0) ? 'var(--text-dim)' : 'white'
                                    }}
                                    onClick={() => {
                                        if (!formData.title) { alert("Mission title is required!"); return; }
                                        if (formData.skills.length === 0) { alert("Please add at least one skill!"); return; }
                                        setStep(2);
                                    }}
                                >
                                    Proceed to Rewards <ChevronRight size={20} />
                                </button>
                            </motion.div>
                        )}

                        {step === 2 && (
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                <div style={{ marginBottom: '2rem' }}>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, isFlash: !formData.isFlash })}
                                        className="glass"
                                        style={{
                                            width: '100%',
                                            padding: '1.25rem',
                                            borderRadius: '16px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            border: formData.isFlash ? '1px solid var(--accent)' : '1px solid var(--border)',
                                            background: formData.isFlash ? 'rgba(245, 158, 11, 0.1)' : 'transparent'
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <Zap size={20} color={formData.isFlash ? 'var(--accent)' : 'var(--text-dim)'} fill={formData.isFlash ? 'var(--accent)' : 'transparent'} />
                                            <div style={{ textAlign: 'left' }}>
                                                <p style={{ fontWeight: '800', fontSize: '0.9rem', color: formData.isFlash ? 'white' : 'var(--text-muted)' }}>Urgent Flash Mission</p>
                                                <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Double Trust Score rewards.</p>
                                            </div>
                                        </div>
                                        <div style={{ width: '36px', height: '20px', borderRadius: '10px', background: formData.isFlash ? 'var(--accent)' : 'var(--bg-subtle)', position: 'relative' }}>
                                            <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: 'white', position: 'absolute', top: '3px', left: formData.isFlash ? '19px' : '3px', transition: 'left 0.2s' }} />
                                        </div>
                                    </button>
                                </div>

                                <div style={{ marginBottom: '2rem' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '800', marginBottom: '1rem', color: 'var(--text-main)', fontSize: '0.9rem' }}>
                                        <Gift size={16} color="var(--secondary)" /> Reward Logic
                                    </label>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                                        {[
                                            { id: 'treat', icon: <Coffee size={18} />, label: 'Treat' },
                                            { id: 'money', icon: <Banknote size={18} />, label: 'Cash' },
                                            { id: 'mutual', icon: <Sparkles size={18} />, label: 'Trade' },
                                        ].map(type => (
                                            <button
                                                key={type.id}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, rewardType: type.id })}
                                                style={{
                                                    padding: '1rem 0.5rem',
                                                    borderRadius: '16px',
                                                    border: '1px solid',
                                                    borderColor: formData.rewardType === type.id ? 'var(--secondary)' : 'var(--border)',
                                                    background: formData.rewardType === type.id ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255,255,255,0.02)',
                                                    color: formData.rewardType === type.id ? 'white' : 'var(--text-muted)',
                                                    transition: 'all 0.3s'
                                                }}
                                            >
                                                <div style={{ color: formData.rewardType === type.id ? 'var(--secondary)' : 'var(--text-dim)', marginBottom: '0.4rem' }}>{type.icon}</div>
                                                <div style={{ fontWeight: '800', fontSize: '0.8rem' }}>{type.label}</div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div style={{ marginBottom: '2rem' }}>
                                    <input
                                        type="text"
                                        placeholder="What's the fixed reward?"
                                        className="input-field"
                                        style={{ height: '52px' }}
                                        required
                                        value={formData.reward}
                                        onChange={(e) => setFormData({ ...formData, reward: e.target.value })}
                                    />
                                </div>

                                <div style={{ marginBottom: '2.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '800', marginBottom: '0.75rem', fontSize: '0.85rem' }}>
                                            <Calendar size={16} color="var(--primary)" /> Date
                                        </label>
                                        <input
                                            type="date"
                                            className="input-field"
                                            style={{ height: '52px' }}
                                            required
                                            min={new Date().toISOString().split('T')[0]}
                                            value={formData.deadlineDate}
                                            onChange={(e) => setFormData({ ...formData, deadlineDate: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '800', marginBottom: '0.75rem', fontSize: '0.85rem' }}>
                                            <Clock size={16} color="var(--primary)" /> Time
                                        </label>
                                        <input
                                            type="time"
                                            className="input-field"
                                            style={{ height: '52px' }}
                                            required
                                            value={formData.deadlineTime}
                                            onChange={(e) => setFormData({ ...formData, deadlineTime: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <button
                                        type="button"
                                        className="btn-secondary"
                                        style={{ flex: 1, height: '56px', borderRadius: '16px' }}
                                        onClick={() => setStep(1)}
                                    >
                                        <ChevronLeft size={18} />
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn-primary"
                                        style={{
                                            flex: 3,
                                            justifyContent: 'center',
                                            height: '56px',
                                            borderRadius: '16px',
                                            background: 'linear-gradient(135deg, var(--primary) 0%, #4338ca 100%)'
                                        }}
                                        disabled={submitting}
                                    >
                                        {submitting ? 'Broadcasting...' : 'Launch Mission'}
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </form>
                </motion.div>
            )}

            <AnimatePresence>
                {step === 3 && (
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="card glass"
                        style={{ textAlign: 'center', padding: '4rem 2rem', borderRadius: '28px' }}
                    >
                        <div style={{
                            width: '80px',
                            height: '80px',
                            background: 'rgba(16, 185, 129, 0.1)',
                            color: 'var(--secondary)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 2rem auto'
                        }}>
                            <CheckCircle2 size={40} />
                        </div>
                        <h2 style={{ fontSize: '2rem', fontWeight: '900', marginBottom: '0.5rem' }}>Live on Feed!</h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginBottom: '2rem' }}>Mission successfully broadcasted.</p>
                        <div style={{ color: 'var(--primary)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.6rem', justifyContent: 'center' }}>
                            <Sparkles size={18} />
                            <span>Redirecting...</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PostRequirement;

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Star, MessageSquare, Zap, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

const Feedback = () => {
    const { user } = useAuth();
    const [content, setContent] = useState('');
    const [rating, setRating] = useState(5);
    const [submitting, setSubmitting] = useState(false);
    const [sent, setSent] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!content.trim()) return;

        setSubmitting(true);
        try {
            await addDoc(collection(db, 'feedback'), {
                userId: user.uid,
                userName: user.displayName,
                content,
                rating,
                createdAt: serverTimestamp()
            });
            setSent(true);
            setTimeout(() => navigate('/'), 3000);
        } catch (error) {
            console.error('Feedback error:', error);
        }
        setSubmitting(false);
    };

    if (sent) {
        return (
            <div style={{ height: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    style={{ background: 'var(--secondary-glow)', padding: '2rem', borderRadius: '50%', marginBottom: '2rem' }}
                >
                    <Heart size={48} color="var(--secondary)" fill="var(--secondary)" />
                </motion.div>
                <h2 style={{ fontSize: '2.5rem', fontWeight: '900', color: 'white' }}>Thank You!</h2>
                <p style={{ color: 'var(--text-dim)', maxWidth: '400px', fontSize: '1.1rem' }}>
                    Your feedback helps us make Xcelerate better for every student. Redirecting you home...
                </p>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '600px', margin: '4rem auto', padding: '0 2rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <div style={{ display: 'inline-flex', padding: '1rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '20px', marginBottom: '1.5rem' }}>
                    <Zap size={32} color="var(--primary)" />
                </div>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '900', color: 'white', marginBottom: '1rem' }}>Share Your Experience</h1>
                <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem' }}>How are we doing? Your input is crucial for our launch.</p>
            </div>

            <form onSubmit={handleSubmit} className="card glass" style={{ padding: '2.5rem' }}>
                <div style={{ marginBottom: '2rem' }}>
                    <label style={{ display: 'block', marginBottom: '1rem', fontWeight: '700', color: 'white' }}>Quick Rating</label>
                    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                        {[1, 2, 3, 4, 5].map((s) => (
                            <button
                                key={s}
                                type="button"
                                onClick={() => setRating(s)}
                                style={{
                                    background: rating >= s ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                    border: 'none',
                                    borderRadius: '12px',
                                    width: '50px',
                                    height: '50px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    transform: rating === s ? 'scale(1.1)' : 'scale(1)'
                                }}
                            >
                                <Star size={20} color={rating >= s ? 'white' : 'var(--text-dim)'} fill={rating >= s ? 'white' : 'transparent'} />
                            </button>
                        ))}
                    </div>
                </div>

                <div style={{ marginBottom: '2.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '1rem', fontWeight: '700', color: 'white' }}>Message</label>
                    <textarea
                        className="input-field"
                        placeholder="What features do you love? What can we improve?"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        style={{ width: '100%', minHeight: '150px', padding: '1rem', resize: 'vertical' }}
                        required
                    />
                </div>

                <button
                    type="submit"
                    className="btn-primary"
                    disabled={submitting}
                    style={{ width: '100%', height: '60px', borderRadius: '16px', fontSize: '1.1rem', fontWeight: '800' }}
                >
                    {submitting ? 'Submitting...' : (
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
                            Post Feedback <Send size={20} />
                        </span>
                    )}
                </button>
            </form>
        </div>
    );
};

export default Feedback;

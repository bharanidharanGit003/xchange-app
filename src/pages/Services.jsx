import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search,
    Filter,
    Star,
    User,
    Briefcase,
    Zap,
    Plus,
    X,
    CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getServices, createService, getUserProfile } from '../utils/firestore';
import { useNavigate } from 'react-router-dom';

const Services = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newService, setNewService] = useState({ title: '', description: '', price: '', category: 'Design' });

    useEffect(() => {
        loadServices();
    }, []);

    const loadServices = async () => {
        const data = await getServices();
        // Enrich with user profiles
        const enriched = await Promise.all(data.map(async (s) => {
            const profile = await getUserProfile(s.userId);
            return { ...s, user: profile };
        }));
        setServices(enriched);
        setLoading(false);
    };

    const handleCreateService = async () => {
        if (!newService.title || !newService.price) return;
        await createService(user.uid, {
            ...newService,
            rating: 5.0,
            reviews: 0
        });
        setShowCreateModal(false);
        setNewService({ title: '', description: '', price: '', category: 'Design' });
        loadServices(); // Refresh
        alert("Gig Posted! You are now open for business.");
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '80px' }}>
            <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '2rem',
                    flexWrap: 'wrap',
                    gap: '1rem'
                }}
            >
                <div>
                    <h1 className="text-gradient" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: '900', lineHeight: '1.1' }}>
                        Hire Talent
                    </h1>
                    <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem' }}>Find students for your next big idea.</p>
                </div>
                <button
                    className="btn-primary"
                    onClick={() => setShowCreateModal(true)}
                    style={{ padding: '0.8rem 1.5rem', borderRadius: '16px', fontSize: '0.95rem' }}
                >
                    <Plus size={20} /> Post a Gig
                </button>
            </motion.header>

            {/* Search Bar */}
            <div className="glass" style={{
                padding: '0.5rem 1rem',
                borderRadius: '16px',
                marginBottom: '2rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                border: '1px solid var(--border)'
            }}>
                <Search size={20} color="var(--text-dim)" />
                <input
                    type="text"
                    placeholder="Search for designers, developers, writers..."
                    style={{
                        background: 'transparent',
                        border: 'none',
                        fontSize: '1rem',
                        color: 'white',
                        flex: 1,
                        outline: 'none',
                        padding: '0.5rem 0'
                    }}
                />
            </div>

            {/* Categories */}
            <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', marginBottom: '2rem', paddingBottom: '0.5rem' }}>
                {['All', 'Design', 'Development', 'Writing', 'Marketing', 'Video'].map((cat, i) => (
                    <button
                        key={cat}
                        style={{
                            padding: '0.6rem 1.25rem',
                            borderRadius: '12px',
                            background: i === 0 ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                            color: i === 0 ? 'white' : 'var(--text-muted)',
                            border: 'none',
                            fontWeight: '700',
                            whiteSpace: 'nowrap',
                            fontSize: '0.9rem'
                        }}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                {loading ? <div style={{ color: 'var(--text-dim)' }}>Loading Gigs...</div> : services.map((service, i) => (
                    <motion.div
                        key={service.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className="glass"
                        style={{
                            borderRadius: '24px',
                            overflow: 'hidden',
                            border: '1px solid var(--border)',
                            display: 'flex',
                            flexDirection: 'column',
                            cursor: 'pointer'
                        }}
                    >
                        {/* Gig Image Placeholder */}
                        <div style={{ height: '160px', background: `linear-gradient(135deg, ${['#4f46e5', '#10b981', '#f59e0b'][i % 3]}40, rgba(0,0,0,0.8))`, position: 'relative' }}>
                            <div style={{ position: 'absolute', top: '1rem', left: '1rem', background: 'rgba(0,0,0,0.6)', padding: '0.4rem 0.8rem', borderRadius: '8px', color: 'white', fontSize: '0.75rem', fontWeight: '800' }}>
                                {service.category}
                            </div>
                        </div>

                        <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: '800', lineHeight: '1.4' }}>{service.title}</h3>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', fontWeight: '700', color: '#fbbf24' }}>
                                    <Star size={14} fill="#fbbf24" /> 5.0
                                </div>
                            </div>

                            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem', flex: 1 }}>
                                {service.description.substring(0, 80)}...
                            </p>

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                    <img
                                        src={service.user?.photoURL || `https://ui-avatars.com/api/?name=${service.user?.displayName || 'U'}`}
                                        style={{ width: '32px', height: '32px', borderRadius: '10px' }}
                                    />
                                    <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-dim)' }}>{service.user?.displayName}</span>
                                </div>
                                <span style={{ fontSize: '1.1rem', fontWeight: '900', color: 'var(--primary)' }}>₹{service.price}</span>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Create Gig Modal */}
            <AnimatePresence>
                {showCreateModal && (
                    <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                        <motion.div
                            initial={{ y: 50, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 50, opacity: 0 }}
                            className="glass"
                            style={{
                                padding: '2rem',
                                borderRadius: '24px',
                                width: '90%',
                                maxWidth: '500px',
                                position: 'relative'
                            }}
                            onClick={e => e.stopPropagation()}
                        >
                            <h2 style={{ fontSize: '1.75rem', fontWeight: '900', marginBottom: '1.5rem' }}>Create a Gig</h2>

                            <div style={{ display: 'grid', gap: '1.25rem' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.5rem', color: 'var(--text-dim)' }}>Gig Title</label>
                                    <input
                                        className="input-field"
                                        placeholder="I will design a modern logo..."
                                        value={newService.title}
                                        onChange={e => setNewService({ ...newService, title: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.5rem', color: 'var(--text-dim)' }}>Price (₹)</label>
                                    <input
                                        className="input-field"
                                        type="number"
                                        placeholder="500"
                                        value={newService.price}
                                        onChange={e => setNewService({ ...newService, price: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.5rem', color: 'var(--text-dim)' }}>Description</label>
                                    <textarea
                                        className="input-field"
                                        rows="3"
                                        placeholder="Details about what you offer..."
                                        value={newService.description}
                                        onChange={e => setNewService({ ...newService, description: e.target.value })}
                                    />
                                </div>

                                <button className="btn-primary" style={{ justifyContent: 'center', marginTop: '1rem' }} onClick={handleCreateService}>
                                    Publish Gig
                                </button>
                            </div>
                            <button onClick={() => setShowCreateModal(false)} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', color: 'var(--text-dim)' }}>
                                <X size={24} />
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Services;

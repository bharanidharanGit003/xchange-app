import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogIn, GraduationCap, ShieldCheck, Zap, Users } from 'lucide-react';

const Login = () => {
    const { login, user } = useAuth();
    const navigate = useNavigate();

    React.useEffect(() => {
        if (user) navigate('/');
    }, [user, navigate]);


    const handleLogin = async () => {
        try {
            await login();
            navigate('/');
        } catch (error) {
            console.error("Login failed", error);
        }
    };

    return (
        <div className="login-page" style={{
            height: '100vh',
            width: '100vw',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--bg-deep)',
            overflow: 'hidden',
            position: 'relative'
        }}>
            {/* Animated Background Orbs */}
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    x: [0, 100, 0],
                    y: [0, 50, 0]
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                style={{
                    position: 'absolute',
                    top: '-10%',
                    right: '-10%',
                    width: '600px',
                    height: '600px',
                    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)',
                    filter: 'blur(80px)',
                    zIndex: 0
                }}
            />
            <motion.div
                animate={{
                    scale: [1, 1.3, 1],
                    x: [0, -100, 0],
                    y: [0, -50, 0]
                }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                style={{
                    position: 'absolute',
                    bottom: '-10%',
                    left: '-10%',
                    width: '500px',
                    height: '500px',
                    background: 'radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, transparent 70%)',
                    filter: 'blur(80px)',
                    zIndex: 0
                }}
            />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="glass"
                style={{
                    padding: '3.5rem',
                    borderRadius: '32px',
                    width: '90%',
                    maxWidth: '480px',
                    textAlign: 'center',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    position: 'relative',
                    zIndex: 1,
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                }}
            >
                <div style={{
                    background: 'linear-gradient(135deg, var(--primary) 0%, #4338ca 100%)',
                    width: '72px',
                    height: '72px',
                    borderRadius: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 2rem auto',
                    color: 'white',
                    boxShadow: '0 10px 20px rgba(99, 102, 241, 0.4)'
                }}>
                    <GraduationCap size={44} />
                </div>

                <h1 style={{
                    marginBottom: '0.75rem',
                    fontSize: '3.5rem',
                    fontWeight: '900',
                    letterSpacing: '-0.06em',
                }} className="text-gradient">
                    Xcelerate
                </h1>

                <p style={{
                    color: 'var(--text-muted)',
                    marginBottom: '2.5rem',
                    fontSize: '1.2rem',
                    lineHeight: '1.4',
                    fontWeight: '500'
                }}>
                    The Professional Collaboration <br /> Network for Students.
                </p>

                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                    marginBottom: '2.5rem'
                }}>
                    <button
                        onClick={handleLogin}
                        className="btn-primary"
                        style={{
                            width: '100%',
                            justifyContent: 'center',
                            height: '64px',
                            fontSize: '1.1rem',
                            borderRadius: '18px',
                            fontWeight: '800'
                        }}
                    >
                        <Zap size={20} fill="white" />
                        Enter the Marketplace
                    </button>
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: '1rem',
                    paddingTop: '2rem',
                    borderTop: '1px solid rgba(255, 255, 255, 0.05)'
                }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ color: 'var(--primary)' }}><ShieldCheck size={20} /></div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: '600' }}>Verified</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ color: 'var(--secondary)' }}><Zap size={20} /></div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: '600' }}>Fast</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ color: 'var(--accent)' }}><Users size={20} /></div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: '600' }}>Exclusive</span>
                    </div>
                </div>

                <p style={{ marginTop: '2.5rem', fontSize: '0.85rem', color: 'var(--text-dim)' }}>
                    Only verified <b>.edu</b> or college emails allowed
                </p>
            </motion.div>
        </div>
    );
};

export default Login;

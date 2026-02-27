import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutGrid,
    MessageSquare,
    SquarePlus,
    Users,
    Trophy,
    User,
    LogOut,
    Zap,
    Heart,
    Shield,
    Heart,
    Shield,
    Clock,
    Briefcase,
    Wallet
} from 'lucide-react';
import './Navbar.css';

import { db } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';

const Navbar = () => {
    const { user, userProfile, logout } = useAuth();
    const [pendingCount, setPendingCount] = React.useState(0);

    React.useEffect(() => {
        if (!user) return;

        // Real-time listener for pending connection requests
        const q = query(
            collection(db, 'connections'),
            where('userId2', '==', user.uid),
            where('status', '==', 'pending')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            setPendingCount(snapshot.size);
        });

        return () => unsubscribe();
    }, [user]);

    const navItems = [
        { icon: <LayoutGrid size={22} />, label: 'Missions', path: '/' },
        { icon: <Briefcase size={22} />, label: 'Find Talent', path: '/services' },
        { icon: <MessageSquare size={22} />, label: 'Collab Hub', path: '/messages' },
        { icon: <SquarePlus size={22} />, label: 'Launch Mission', path: '/post' },
        { icon: <Clock size={22} />, label: 'Mission Control', path: '/mission-control' },
        {
            icon: <Users size={22} />,
            label: 'Campus Network',
            path: '/network',
            badge: pendingCount > 0
        },
        { icon: <Wallet size={22} />, label: 'My Wallet', path: '/wallet' },
        { icon: <Trophy size={22} />, label: 'Leaderboard', path: '/insights' },
    ];

    return (
        <nav className="navbar-sidebar">
            <div className="navbar-brand">
                <div className="brand-icon">
                    <Zap size={28} strokeWidth={3} color="var(--primary)" fill="var(--primary)" />
                </div>
                <span className="brand-text">Xcelerate</span>
            </div>

            <div className="navbar-nav">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    >
                        <span className="nav-icon">
                            {item.icon}
                            {item.badge && (
                                <span style={{
                                    position: 'absolute',
                                    top: '0',
                                    right: '0',
                                    width: '8px',
                                    height: '8px',
                                    background: '#ef4444',
                                    borderRadius: '50%',
                                    border: '2px solid var(--bg-surface)'
                                }} />
                            )}
                        </span>
                        <span className="nav-label">{item.label}</span>
                    </NavLink>
                ))}
            </div>

            <div className="navbar-footer">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
                    <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} style={{ padding: '0.75rem' }}>
                        <User size={20} /> <span className="nav-label">My Profile</span>
                    </NavLink>
                    <NavLink to="/feedback" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} style={{ padding: '0.75rem' }}>
                        <Heart size={20} /> <span className="nav-label">Feedback</span>
                    </NavLink>

                </div>

                <div className="user-profile">
                    <img
                        src={user?.photoURL || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user?.displayName || 'User')}
                        alt="Profile"
                        className="profile-avatar"
                    />
                    <div className="user-info">
                        <p className="user-name">{user?.displayName || 'Student'}</p>
                        <p className="user-role">XP: {userProfile?.trustScore || 0}</p>
                    </div>
                </div>
                <button
                    onClick={logout}
                    className="logout-button"
                >
                    <LogOut size={20} />
                    Sign Out
                </button>
            </div>
        </nav>
    );
};

export default Navbar;

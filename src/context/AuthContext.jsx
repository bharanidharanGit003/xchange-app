import React, { createContext, useContext, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';
import { auth, googleProvider, db } from '../firebase';
import { onAuthStateChanged, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { doc, onSnapshot, collection, query, where } from 'firebase/firestore';
import { createUserProfile, getUserProfile, updateUserProfile } from '../utils/firestore';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [userProfile, setUserProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let unsubscribers = [];

        // 1. Handle redirect results (for mobile/safari)
        getRedirectResult(auth).then((result) => {
            if (result?.user) {
                console.log("Redirect login successful");
                setUser(result.user);
            }
        }).catch(err => console.error("Initial redirect check error:", err));

        // 2. Auth state listener
        const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
            console.log("Auth State Changed: ", currentUser ? "User Logged In" : "No User");

            // Clean up previous listeners
            unsubscribers.forEach(unsub => unsub());
            unsubscribers = [];

            if (currentUser) {
                setUser(currentUser);

                // Aggregation State
                let localProfile = null;
                let localXP = 0;
                let localRatings = { quality: { good: 0, poor: 0 }, timing: { 'on-time': 0, delayed: 0 }, status: { finished: 0, ignored: 0 } };

                const mergeAndSet = () => {
                    if (!localProfile) return;

                    // Source of Truth: Logs override profile fields for stats
                    const finalProfile = {
                        ...localProfile,
                        trustScore: localXP,
                        ratings: localRatings
                    };

                    // SYNC BACK TO FIRESTORE (Self-Healing)
                    // This ensures other users (Leaderboard/Chat) see the correct stats
                    const currentDbRatings = localProfile.ratings || {};
                    const ratingsChanged = JSON.stringify(currentDbRatings) !== JSON.stringify(localRatings);
                    const xpChanged = localProfile.trustScore !== localXP;

                    if (xpChanged || ratingsChanged) {
                        updateUserProfile(currentUser.uid, {
                            trustScore: localXP,
                            ratings: localRatings
                        }).catch(e => console.warn("Background sync failed:", e));
                    }

                    setUserProfile(finalProfile);
                    setLoading(false);
                };

                // A. Profile Listener
                const u1 = onSnapshot(doc(db, 'users', currentUser.uid), (docSnap) => {
                    if (docSnap.exists()) {
                        localProfile = { id: docSnap.id, ...docSnap.data() };
                        mergeAndSet();
                    } else {
                        createUserProfile(currentUser).then(p => {
                            if (p) { localProfile = p; mergeAndSet(); }
                        });
                    }
                }, (err) => { console.error("Profile listen error:", err); setLoading(false); });
                unsubscribers.push(u1);

                // B. XP Logs Listener (Source of Truth for Trust Score)
                const u2 = onSnapshot(query(collection(db, 'xp_logs'), where('userId', '==', currentUser.uid)), (snap) => {
                    localXP = snap.docs.reduce((acc, curr) => acc + (curr.data().amount || 0), 0);
                    mergeAndSet();
                }, (err) => console.warn("XP Logs access restricted or empty."));
                unsubscribers.push(u2);

                // C. Reputation Logs Listener (Source of Truth for Ratings)
                const u3 = onSnapshot(query(collection(db, 'reputation_logs'), where('userId', '==', currentUser.uid)), (snap) => {
                    const r = { quality: { good: 0, poor: 0 }, timing: { 'on-time': 0, delayed: 0 }, status: { finished: 0, ignored: 0 } };
                    snap.forEach(d => {
                        const f = d.data().feedback;
                        if (f) {
                            if (f.quality && f.quality in r.quality) r.quality[f.quality]++;
                            if (f.timing && f.timing in r.timing) r.timing[f.timing]++;
                            if (f.status && f.status in r.status) r.status[f.status]++;
                        }
                    });
                    localRatings = r;
                    mergeAndSet();
                }, (err) => console.warn("Reputation Logs access restricted or empty."));
                unsubscribers.push(u3);

            } else {
                setUser(null);
                setUserProfile(null);
                setLoading(false);
            }
        });

        // 3. Safety timeout
        const timer = setTimeout(() => {
            if (loading) setLoading(false);
        }, 8000);

        return () => {
            unsubscribeAuth();
            unsubscribers.forEach(unsub => unsub());
            clearTimeout(timer);
        };
    }, []);

    useEffect(() => {
        if (Capacitor.isNativePlatform()) {
            GoogleAuth.initialize({
                clientId: '1085090755280-0ag631d571ksqemvol9vgmmpja41q5o8.apps.googleusercontent.com',
                scopes: ['profile', 'email'],
                grantOfflineAccess: true,
            });
        }
    }, []);

    const login = async () => {
        try {
            if (Capacitor.isNativePlatform()) {
                // Method 1: NATIVE GOOGLE AUTH (The "Correct Path")
                // This uses the Android OS login sheet, bypassing the WebView entirely.
                const googleUser = await GoogleAuth.signIn();

                // Create credential using the ID token from Google
                const credential = GoogleAuthProvider.credential(googleUser.authentication.idToken);

                // Sign in with Firebase
                const result = await signInWithCredential(auth, credential);
                return result.user;
            } else {
                // Method 2: WEB POPUP (For PWA/Desktop)
                const result = await signInWithPopup(auth, googleProvider);
                return result.user;
            }
        } catch (error) {
            console.error("Login Error:", error);
            alert(`Authentication Failed: ${error.message}`);
        }
    };

    const logout = () => signOut(auth);

    const refreshProfile = async () => {
        if (user) {
            try {
                const profile = await getUserProfile(user.uid);
                setUserProfile(profile);
            } catch (e) {
                console.error("Manual profile refresh failed:", e);
            }
        }
    };

    return (
        <AuthContext.Provider value={{ user, userProfile, loading, login, logout, refreshProfile }}>
            {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f8fafc' }}>
                    <div style={{ textAlign: 'center' }}>
                        <div className="animate-spin" style={{ width: '40px', height: '40px', border: '3px solid #e2e8f0', borderTop: '3px solid #4f46e5', borderRadius: '50%', margin: '0 auto 1rem' }}></div>
                        <p style={{ color: '#64748b' }}>Loading xchange...</p>
                    </div>
                </div>
            ) : (
                children
            )}
        </AuthContext.Provider>
    );
};

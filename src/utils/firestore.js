// Firestore Collection Structure
/*
users: {
  uid: {
    email,
    displayName,
    photoURL,
    college,
    department,
    year,
    skills: [],
    bio,
    workPreference: 'soft' | 'hard',
    networkingEnabled: boolean,
    trustScore: number,
    completedWorks: number,
    createdAt,
    socialLinks: { linkedin, github, portfolio }
  }
}

requirements: {
  id: {
    userId,
    title,
    description,
    type: 'soft' | 'hard',
    rewardType: 'treat' | 'money' | 'mutual',
    reward,
    deadline: timestamp,
    skills: [],
    college,
    collaboration: 'solo' | 'together',
    status: 'open' | 'in-progress' | 'completed' | 'cancelled',
    createdAt,
    interestedUsers: []
  }
}

agreements: {
  id: {
    requirementId,
    requesterId,
    providerId,
    status: 'chat' | 'demo-submitted' | 'active' | 'completed',
    demoUrl,
    deadline: timestamp,
    messages: [],
    createdAt,
    completedAt
  }
}

connections: {
  id: {
    userId1,
    userId2,
    status: 'pending' | 'accepted',
    createdAt
  }
}

skillProofs: {
  id: {
    userId,
    title,
    type,
    url,
    verified: boolean,
    createdAt
  }
}
*/

import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit,
    serverTimestamp,
    Timestamp,
    arrayUnion,
    arrayRemove,
    increment
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';

// User Management
export const createUserProfile = async (user, additionalData = {}) => {
    try {
        const userRef = doc(db, 'users', user.uid);
        const snapshot = await getDoc(userRef);

        if (!snapshot.exists()) {
            const { email, displayName, photoURL } = user;
            const createdAt = serverTimestamp();

            await setDoc(userRef, {
                email,
                displayName,
                photoURL,
                college: '',
                department: '',
                year: '',
                skills: [],
                bio: '',
                workPreference: 'soft',
                networkingEnabled: true,
                trustScore: 0,
                completedWorks: 0,
                followers: [],
                following: [],
                socialLinks: { instagram: '', linkedin: '', github: '', portfolio: '' },
                walletBalance: 0,
                createdAt,
                ...additionalData
            });
        }

        return getUserProfile(user.uid);
    } catch (error) {
        console.warn("Firestore error in createUserProfile (possibly offline):", error.message);
        // Return a basic profile instead of failing
        return {
            id: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            skills: [],
            college: '',
            isOffline: true
        };
    }
};

export const getUserProfile = async (userId) => {
    try {
        const userRef = doc(db, 'users', userId);
        const snapshot = await getDoc(userRef);
        return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
    } catch (error) {
        if (error.code === 'unavailable' || error.message?.includes('offline')) {
            console.warn("Firestore offline, profile might be limited");
            return null;
        }
        console.error("Error in getUserProfile:", error);
        return null;
    }
};

export const updateUserProfile = async (userId, data) => {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, data);
};

export const awardXP = async (userId, amount, reason = 'reward') => {
    try {
        const xpRef = collection(db, 'xp_logs');
        await addDoc(xpRef, {
            userId,
            amount,
            reason,
            timestamp: serverTimestamp()
        });

        // Update User Trust Score
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, {
            trustScore: increment(amount)
        });

        console.log(`XP Awarded to ${userId}: ${amount} (Reason: ${reason})`);
    } catch (error) {
        console.error("XP Logging Error:", error);
    }
};

// Requirements Management
export const createRequirement = async (userId, requirementData) => {
    try {
        console.log("Attempting to create requirement for user:", userId);
        const requirementsRef = collection(db, 'requirements');
        const docRef = await addDoc(requirementsRef, {
            userId,
            ...requirementData,
            status: 'open',
            interestedUsers: [],
            createdAt: serverTimestamp()
        });
        console.log("Requirement successfully created with ID:", docRef.id);
        return docRef.id;
    } catch (error) {
        console.error("Critical error in createRequirement:", error);
        throw error;
    }
};

// Services (Gigs) Management
export const createService = async (userId, serviceData) => {
    try {
        const servicesRef = collection(db, 'services');
        const docRef = await addDoc(servicesRef, {
            userId,
            ...serviceData,
            status: 'active',
            createdAt: serverTimestamp()
        });
        return docRef.id;
    } catch (error) {
        console.error("Error in createService:", error);
        throw error;
    }
};

export const getServices = async () => {
    try {
        const q = query(
            collection(db, 'services'),
            where('status', '==', 'active'),
            orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error("Error in getServices:", error);
        return [];
    }
};

export const updateWalletBalance = async (userId, amount, type = 'credit', description = 'Transaction') => {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
        walletBalance: increment(amount)
    });

    // Log transaction
    await addDoc(collection(db, 'transactions'), {
        userId,
        amount,
        type,
        description,
        timestamp: serverTimestamp()
    });
};

export const getTransactions = async (userId) => {
    const q = query(
        collection(db, 'transactions'),
        where('userId', '==', userId),
        orderBy('timestamp', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => d.data());
};

export const getRequirements = async () => {
    try {
        const now = Timestamp.now();
        const sevenDaysAgoSeconds = now.seconds - (7 * 24 * 60 * 60);

        // Fetch open requirements and filter by date client-side to avoid Index requirement
        const q = query(
            collection(db, 'requirements'),
            where('status', '==', 'open')
        );
        const snapshot = await getDocs(q);

        return snapshot.docs
            .map(doc => ({ id: doc.id, ...doc.data() }))
            .filter(req => (req.createdAt?.seconds || 0) > sevenDaysAgoSeconds)
            .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    } catch (error) {
        console.error("Error in getRequirements:", error);
        return [];
    }
};

export const getRequirementById = async (id) => {
    const docRef = doc(db, 'requirements', id);
    const snapshot = await getDoc(docRef);
    return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
};

export const updateRequirement = async (id, data) => {
    const reqRef = doc(db, 'requirements', id);
    await updateDoc(reqRef, data);
};

export const deleteRequirement = async (id) => {
    const reqRef = doc(db, 'requirements', id);
    await deleteDoc(reqRef);
};

export const expressInterest = async (requirementId, userId) => {
    const reqRef = doc(db, 'requirements', requirementId);
    const req = await getDoc(reqRef);
    const interestedUsers = req.data().interestedUsers || [];

    if (!interestedUsers.includes(userId)) {
        await updateDoc(reqRef, {
            interestedUsers: [...interestedUsers, userId]
        });
    }
};

// Agreement Management
export const createAgreement = async (requirementId, requesterId, providerId, proposal = '', metadata = {}) => {
    const agreementsRef = collection(db, 'agreements');
    const docRef = await addDoc(agreementsRef, {
        requirementId,
        requesterId, // The person who POSTED the requirement
        providerId,  // The person who is APPLYING (the worker)
        proposal,
        ...metadata,
        status: 'pending',
        messages: proposal ? [{
            id: 'init',
            senderId: providerId,
            text: `PROPOSAL: ${proposal}`,
            timestamp: Timestamp.now(),
            type: 'system'
        }] : [],
        createdAt: serverTimestamp()
    });
    return docRef.id;
};

export const updateAgreement = async (id, data) => {
    const agreementRef = doc(db, 'agreements', id);
    await updateDoc(agreementRef, data);
};

export const completeAgreement = async (agreementId, requirementId, feedback = null) => {
    const agreementRef = doc(db, 'agreements', agreementId);
    const agSnap = await getDoc(agreementRef);

    if (agSnap.exists()) {
        const data = agSnap.data();
        await updateDoc(agreementRef, { status: 'completed', completedAt: serverTimestamp() });

        // Retrieve requirement details for the portfolio
        let reqData = {};
        if (requirementId) {
            const rSnap = await getDoc(doc(db, 'requirements', requirementId));
            if (rSnap.exists()) reqData = rSnap.data();
        }

        // Award XP (2x if it was a flash mission)
        const xpMultiplier = reqData.isFlash ? 2 : 1;
        await awardXP(data.requesterId, 10);
        await awardXP(data.providerId, 25 * xpMultiplier);

        // Update Provider's Reputation Stats (Trust Grid)
        if (feedback) {
            // 1. Try Direct Update (Fast)
            try {
                const providerRef = doc(db, 'users', data.providerId);
                const ratingsUpdate = { ratings: { quality: {}, timing: {}, status: {} } };
                if (feedback.quality) ratingsUpdate.ratings.quality[feedback.quality] = increment(1);
                if (feedback.timing) ratingsUpdate.ratings.timing[feedback.timing] = increment(1);
                if (feedback.status) ratingsUpdate.ratings.status[feedback.status] = increment(1);
                await setDoc(providerRef, ratingsUpdate, { merge: true });
            } catch (err) {
                console.warn("Direct reputation update failed (security rules), falling back to logs.");
            }

            // 2. Always Log for Reliability (AuthContext will pick this up)
            try {
                await addDoc(collection(db, 'reputation_logs'), {
                    userId: data.providerId,
                    feedback,
                    timestamp: serverTimestamp()
                });
            } catch (logErr) {
                console.error("Failed to log reputation:", logErr);
            }
        }

        // Archiving to Provider's verified portfolio
        if (reqData.title) {
            const historyItem = {
                id: agreementId,
                title: reqData.title,
                skills: reqData.skills || [],
                xpEarned: 25 * xpMultiplier,
                completedAt: Timestamp.now(),
                feedback: feedback
            };

            // 1. Try Direct Update
            try {
                const providerRef = doc(db, 'users', data.providerId);
                await updateDoc(providerRef, {
                    verifiedHistory: arrayUnion(historyItem)
                });
            } catch (err) {
                console.warn("Direct portfolio update failed, logging instead.");
            }

            // 2. Log for Reliability
            try {
                await addDoc(collection(db, 'portfolio_logs'), {
                    userId: data.providerId,
                    item: historyItem,
                    timestamp: serverTimestamp()
                });
            } catch (logErr) {
                console.error("Failed to log portfolio item:", logErr);
            }
        }

        // Mark requirement as completed in history
        if (requirementId) {
            await updateDoc(doc(db, 'requirements', requirementId), { status: 'completed' });
        }
    }
};

export const getAgreementsByUser = async (userId) => {
    try {
        const q1 = query(collection(db, 'agreements'), where('requesterId', '==', userId));
        const q2 = query(collection(db, 'agreements'), where('providerId', '==', userId));

        const [snapshot1, snapshot2] = await Promise.all([getDocs(q1), getDocs(q2)]);

        const allAgreements = [
            ...snapshot1.docs.map(doc => ({ id: doc.id, ...doc.data() })),
            ...snapshot2.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        ];

        // Hydrate with requirement titles for better inbox readability
        const hydrated = await Promise.all(allAgreements.map(async (ag) => {
            if (ag.requirementId) {
                const reqDoc = await getDoc(doc(db, 'requirements', ag.requirementId));
                if (reqDoc.exists()) {
                    return { ...ag, requirementTitle: reqDoc.data().title };
                }
            }
            return { ...ag, requirementTitle: 'Agreement Negotiation' };
        }));

        return hydrated.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    } catch (error) {
        console.error("Error in getAgreementsByUser:", error);
        return [];
    }
};

export const addMessageToAgreement = async (agreementId, message) => {
    try {
        const agreementRef = doc(db, 'agreements', agreementId);
        await updateDoc(agreementRef, {
            messages: arrayUnion({
                id: Math.random().toString(36).substring(7),
                ...message,
                timestamp: Timestamp.now()
            })
        });
    } catch (error) {
        console.error("Error in addMessageToAgreement:", error);
        throw error;
    }
};

export const acceptConnectionRequest = async (connectionId) => {
    try {
        const connRef = doc(db, 'connections', connectionId);
        const snap = await getDoc(connRef);
        if (snap.exists()) {
            const data = snap.data();
            await updateDoc(connRef, { status: 'accepted' });

            // Award XP to both for connecting
            await awardXP(data.userId1, 5);
            await awardXP(data.userId2, 5);
        }
    } catch (error) {
        console.error("Error in acceptConnectionRequest:", error);
        throw error;
    }
};

export const rejectConnectionRequest = async (connectionId) => {
    const connRef = doc(db, 'connections', connectionId);
    await deleteDoc(connRef);
};

export const getPendingConnections = async (userId) => {
    const q = query(collection(db, 'connections'), where('userId2', '==', userId), where('status', '==', 'pending'));
    const snapshot = await getDocs(q);

    // Fetch user profiles for the senders
    const requestsWithProfiles = await Promise.all(
        snapshot.docs.map(async (d) => {
            const data = d.data();
            const profile = await getUserProfile(data.userId1);
            return { id: d.id, ...data, sender: profile };
        })
    );
    return requestsWithProfiles;
};

export const deleteAgreement = async (agreementId) => {
    const agreementRef = doc(db, 'agreements', agreementId);
    await deleteDoc(agreementRef);
};

export const blockUser = async (currentUserId, targetUserId) => {
    const userRef = doc(db, 'users', currentUserId);
    await updateDoc(userRef, {
        blockedUsers: arrayUnion(targetUserId)
    });
};

export const deleteMessage = async (agreementId, messageObject) => {
    const agreementRef = doc(db, 'agreements', agreementId);
    await updateDoc(agreementRef, {
        messages: arrayRemove(messageObject)
    });
};

export const followUser = async (currentUserId, targetUserId) => {
    const targetRef = doc(db, 'users', targetUserId);
    const currentRef = doc(db, 'users', currentUserId);

    await updateDoc(targetRef, {
        followers: arrayUnion(currentUserId)
    });
    await updateDoc(currentRef, {
        following: arrayUnion(targetUserId)
    });
};



// File Upload
export const uploadFile = async (file, path) => {
    const storageRef = ref(storage, `${path}/${Date.now()}_${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
};

// Networking
export const sendConnectionRequest = async (fromUserId, toUserId) => {
    if (fromUserId === toUserId) return;

    const connectionsRef = collection(db, 'connections');

    // Check both directions with simple queries to satisfy basic security rules
    const q1 = query(connectionsRef, where('userId1', '==', fromUserId), where('userId2', '==', toUserId));
    const q2 = query(connectionsRef, where('userId1', '==', toUserId), where('userId2', '==', fromUserId));

    const [snap1, snap2] = await Promise.all([getDocs(q1), getDocs(q2)]);

    if (snap1.empty && snap2.empty) {
        await addDoc(connectionsRef, {
            userId1: fromUserId,
            userId2: toUserId,
            status: 'pending',
            createdAt: serverTimestamp()
        });
    }
};

export const rejectAgreement = async (agreementId, requirementId, workerUid) => {
    try {
        const agreementRef = doc(db, 'agreements', agreementId);
        await deleteDoc(agreementRef);

        const requirementRef = doc(db, 'requirements', requirementId);
        await updateDoc(requirementRef, {
            interestedUsers: arrayRemove(workerUid)
        });
        return true;
    } catch (error) {
        console.error("Error in rejectAgreement:", error);
        throw error;
    }
};

export const getConnections = async (userId) => {
    const q1 = query(collection(db, 'connections'), where('userId1', '==', userId));
    const q2 = query(collection(db, 'connections'), where('userId2', '==', userId));

    const [snapshot1, snapshot2] = await Promise.all([getDocs(q1), getDocs(q2)]);

    return [
        ...snapshot1.docs.map(doc => ({ id: doc.id, ...doc.data() })),
        ...snapshot2.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    ];
};

export const getNetworkUsers = async () => {
    const q = query(collection(db, 'users'), where('networkingEnabled', '==', true));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// Skill Proofs
export const addSkillProof = async (userId, proofData) => {
    const proofsRef = collection(db, 'skillProofs');
    await addDoc(proofsRef, {
        userId,
        ...proofData,
        verified: false,
        createdAt: serverTimestamp()
    });
};

export const getSkillProofs = async (userId) => {
    const q = query(collection(db, 'skillProofs'), where('userId', '==', userId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// Analytics
export const getInsightsData = async () => {
    const requirements = await getDocs(collection(db, 'requirements'));
    const users = await getDocs(collection(db, 'users'));

    // Aggregate data for insights
    const skillsCount = {};
    const rewardTypes = { money: 0, treat: 0, mutual: 0 };

    requirements.forEach(doc => {
        const data = doc.data();
        data.skills?.forEach(skill => {
            skillsCount[skill] = (skillsCount[skill] || 0) + 1;
        });
        if (data.rewardType) {
            rewardTypes[data.rewardType]++;
        }
    });

    return {
        totalUsers: users.size,
        totalRequirements: requirements.size,
        skillsCount,
        rewardTypes,
        activeUsers: users.docs.filter(doc => doc.data().networkingEnabled).length
    };
};

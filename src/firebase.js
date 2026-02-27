// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBEItjo4a6Um5B41qOKiBAXViETEg5rtPw",
    authDomain: "xchange-693cd.firebaseapp.com",
    projectId: "xchange-693cd",
    storageBucket: "xchange-693cd.appspot.com",
    messagingSenderId: "1085090755280",
    appId: "1:1085090755280:web:57cc786856859f26e8a4d5",
    measurementId: "G-NBZ14WNJTE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
let analytics = null;
try {
    if (typeof window !== 'undefined') {
        analytics = getAnalytics(app);
    }
} catch (error) {
    console.warn("Firebase Analytics failed to initialize:", error);
}
const auth = getAuth(app);
const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    experimentalForceLongPolling: true,
});
const storage = getStorage(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
    prompt: 'select_account'
});

export { app, analytics, auth, db, storage, googleProvider };

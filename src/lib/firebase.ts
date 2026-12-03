import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signInAnonymously,
  signOut,
  updateProfile,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  collection,
  query,
  where,
  orderBy,
  getDocs,
  addDoc,
  deleteDoc,
  limit
} from 'firebase/firestore';
import { AppUser, UserCallSession, UserSettings, WhiteboardItem } from '../types';

// Read config from firebase-applet-config.json if available or fallback
const firebaseConfig = {
  projectId: "gen-lang-client-0117125691",
  appId: "1:75563573193:web:a0566ebbd2e4f765fc5218",
  apiKey: "AIzaSyCUMXa3Hv6aWuAEQxKnKa83hEYZIq6xLE8",
  authDomain: "gen-lang-client-0117125691.firebaseapp.com",
  storageBucket: "gen-lang-client-0117125691.firebasestorage.app",
  messagingSenderId: "75563573193"
};

// Initialize Firebase App instance safely
export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);

const googleProvider = new GoogleAuthProvider();
// Workspace Drive scope for saving transcripts and syncing documents
googleProvider.addScope('https://www.googleapis.com/auth/drive.file');

// In-memory cache for Google OAuth access token
let cachedGoogleAccessToken: string | null = null;

// Local Storage Cache Keys for resilient persistence
const CACHE_KEYS = {
  USER_PROFILE: 'avatar_live_user_profile',
  CALL_SESSIONS: 'avatar_live_call_sessions',
  SAVED_NOTES: 'avatar_live_saved_notes',
  USER_SETTINGS: 'avatar_live_user_settings'
};

/**
 * Format Firebase user into standardized AppUser
 */
export function formatAppUser(user: User | null): AppUser | null {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName || (user.isAnonymous ? 'Guest User' : user.email?.split('@')[0] || 'User'),
    photoURL: user.photoURL,
    isAnonymous: user.isAnonymous,
    lastLoginAt: new Date().toISOString()
  };
}

/**
 * Firebase Authentication API
 */
export const AuthAPI = {
  // Register with Email & Password
  registerWithEmail: async (email: string, password: string, displayName: string): Promise<AppUser> => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) {
      await updateProfile(cred.user, { displayName });
    }
    const appUser = formatAppUser(cred.user)!;
    appUser.displayName = displayName || appUser.displayName;
    await UserDataAPI.saveUserProfile(appUser);
    return appUser;
  },

  // Login with Email & Password
  loginWithEmail: async (email: string, password: string): Promise<AppUser> => {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const appUser = formatAppUser(cred.user)!;
    await UserDataAPI.saveUserProfile(appUser);
    return appUser;
  },

  // Login with Google Popup (captures OAuth access token for Google Drive integration)
  loginWithGoogle: async (): Promise<AppUser> => {
    const cred = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(cred);
    if (credential?.accessToken) {
      cachedGoogleAccessToken = credential.accessToken;
    }
    const appUser = formatAppUser(cred.user)!;
    await UserDataAPI.saveUserProfile(appUser);
    return appUser;
  },

  // Get cached Google Access Token (in-memory)
  getGoogleAccessToken: async (): Promise<string | null> => {
    return cachedGoogleAccessToken;
  },

  // Request or refresh Google Drive Access Token
  requestGoogleDriveToken: async (): Promise<string> => {
    if (cachedGoogleAccessToken) {
      return cachedGoogleAccessToken;
    }
    const cred = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(cred);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain Google Drive access token from Google Sign-In.');
    }
    cachedGoogleAccessToken = credential.accessToken;
    const appUser = formatAppUser(cred.user)!;
    await UserDataAPI.saveUserProfile(appUser);
    return cachedGoogleAccessToken;
  },

  // Guest / Anonymous sign in
  loginAnonymously: async (): Promise<AppUser> => {
    const cred = await signInAnonymously(auth);
    const appUser = formatAppUser(cred.user)!;
    await UserDataAPI.saveUserProfile(appUser);
    return appUser;
  },

  // Sign out
  logout: async (): Promise<void> => {
    await signOut(auth);
    cachedGoogleAccessToken = null;
    localStorage.removeItem(CACHE_KEYS.USER_PROFILE);
  },

  // Update Display Name
  updateDisplayName: async (displayName: string): Promise<void> => {
    if (auth.currentUser) {
      await updateProfile(auth.currentUser, { displayName });
      const user = formatAppUser(auth.currentUser);
      if (user) {
        user.displayName = displayName;
        await UserDataAPI.saveUserProfile(user);
      }
    }
  },

  // Auth state listener
  onAuthStateChanged: (callback: (user: AppUser | null) => void) => {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const appUser = formatAppUser(firebaseUser);
        callback(appUser);
      } else {
        callback(null);
      }
    });
  }
};

/**
 * User Data Persistence & Cloud Sync API
 */
export const UserDataAPI = {
  // Save or update User Profile
  saveUserProfile: async (user: AppUser): Promise<void> => {
    try {
      localStorage.setItem(`${CACHE_KEYS.USER_PROFILE}_${user.uid}`, JSON.stringify(user));
      try {
        const userRef = doc(db, 'users', user.uid);
        await setDoc(userRef, {
          ...user,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch {
        // Firestore fallback to local
      }
    } catch {
      // ignore
    }
  },

  // Get User Profile
  getUserProfile: async (uid: string): Promise<AppUser | null> => {
    try {
      const userRef = doc(db, 'users', uid);
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        return snap.data() as AppUser;
      }
    } catch {
      // fallback
    }

    const cached = localStorage.getItem(`${CACHE_KEYS.USER_PROFILE}_${uid}`);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        return null;
      }
    }
    return null;
  },

  // Save Call Session Record
  saveCallSession: async (session: UserCallSession): Promise<void> => {
    try {
      // 1. Cache locally
      const key = `${CACHE_KEYS.CALL_SESSIONS}_${session.userId}`;
      const existingStr = localStorage.getItem(key);
      const existing: UserCallSession[] = existingStr ? JSON.parse(existingStr) : [];
      const updated = [session, ...existing.filter(s => s.id !== session.id)].slice(0, 30);
      localStorage.setItem(key, JSON.stringify(updated));

      // 2. Sync to Firestore
      try {
        const sessionRef = doc(db, 'call_sessions', session.id);
        await setDoc(sessionRef, {
          ...session,
          createdAt: new Date().toISOString()
        });
      } catch {
        // Local fallback
      }
    } catch (e) {
      console.warn('Failed to save call session:', e);
    }
  },

  // Fetch Call Sessions for User
  getCallSessions: async (userId: string): Promise<UserCallSession[]> => {
    try {
      const q = query(
        collection(db, 'call_sessions'),
        where('userId', '==', userId),
        orderBy('startTime', 'desc'),
        limit(20)
      );
      const querySnapshot = await getDocs(q);
      const results: UserCallSession[] = [];
      querySnapshot.forEach(docSnap => {
        results.push(docSnap.data() as UserCallSession);
      });
      if (results.length > 0) {
        return results;
      }
    } catch {
      // fallback
    }

    const cached = localStorage.getItem(`${CACHE_KEYS.CALL_SESSIONS}_${userId}`);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        return [];
      }
    }
    return [];
  },

  // Save Whiteboard Notes for persistent review
  saveWhiteboardNotes: async (userId: string, notes: WhiteboardItem[]): Promise<void> => {
    try {
      const key = `${CACHE_KEYS.SAVED_NOTES}_${userId}`;
      localStorage.setItem(key, JSON.stringify(notes));

      try {
        const notesDoc = doc(db, 'user_whiteboards', userId);
        await setDoc(notesDoc, {
          userId,
          notes,
          updatedAt: new Date().toISOString()
        });
      } catch {
        // fallback
      }
    } catch {
      // ignore
    }
  },

  // Get Saved Whiteboard Notes
  getWhiteboardNotes: async (userId: string): Promise<WhiteboardItem[]> => {
    try {
      const notesDoc = doc(db, 'user_whiteboards', userId);
      const snap = await getDoc(notesDoc);
      if (snap.exists()) {
        const data = snap.data();
        if (data.notes && Array.isArray(data.notes)) {
          return data.notes;
        }
      }
    } catch {
      // fallback
    }

    const cached = localStorage.getItem(`${CACHE_KEYS.SAVED_NOTES}_${userId}`);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        return [];
      }
    }
    return [];
  },

  // Save User Settings
  saveUserSettings: async (userId: string, settings: UserSettings): Promise<void> => {
    try {
      const key = `${CACHE_KEYS.USER_SETTINGS}_${userId}`;
      localStorage.setItem(key, JSON.stringify(settings));

      try {
        const settingsDoc = doc(db, 'user_settings', userId);
        await setDoc(settingsDoc, {
          userId,
          ...settings,
          updatedAt: new Date().toISOString()
        });
      } catch {
        // fallback
      }
    } catch {
      // ignore
    }
  },

  // Get User Settings
  getUserSettings: async (userId: string): Promise<UserSettings | null> => {
    try {
      const settingsDoc = doc(db, 'user_settings', userId);
      const snap = await getDoc(settingsDoc);
      if (snap.exists()) {
        return snap.data() as UserSettings;
      }
    } catch {
      // fallback
    }

    const cached = localStorage.getItem(`${CACHE_KEYS.USER_SETTINGS}_${userId}`);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        return null;
      }
    }
    return null;
  }
};

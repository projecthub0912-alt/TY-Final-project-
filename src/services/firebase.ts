import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, setDoc } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBTYToL5a0JjVbuwBHBh_mep9KT3TFDjRg",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "ty-project-c8f71.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "ty-project-c8f71",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "ty-project-c8f71.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "645354569842",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:645354569842:web:392dd4e9c928515c2782eb",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-SLZTYBFWFE"
};

import { getStorage } from "firebase/storage";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);

export interface UserData {
  name: string;
  bloodGroup: string;
  organType: string;
  userType: 'donor' | 'receiver';
  location: {
    lat: number;
    lng: number;
    address?: string;
  };
  phone?: string;
  role?: 'user' | 'admin';
}

// Registration Function including Firestore Profile Creation
export const registerUser = async (email: string, password: string, userData: UserData) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Create User Profile in Firestore
    await setDoc(doc(db, "users", user.uid), {
      ...userData,
      uid: user.uid,
      email: email,
      createdAt: new Date().toISOString()
    });

    return user;
  } catch (error) {
    throw error;
  }
};

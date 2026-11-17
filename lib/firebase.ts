import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Web app config is not secret; access is controlled by Firebase security rules.
const firebaseConfig = {
  apiKey: "AIzaSyBfi2Lw0ifA8_sdD8aIBh_XRBg5WLh_a2I",
  authDomain: "pocket-heist-web-hl.firebaseapp.com",
  projectId: "pocket-heist-web-hl",
  storageBucket: "pocket-heist-web-hl.firebasestorage.app",
  messagingSenderId: "995831214571",
  appId: "1:995831214571:web:dbc17013a4d885d7e1a9ae",
  measurementId: "G-B544W6XYHX",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;

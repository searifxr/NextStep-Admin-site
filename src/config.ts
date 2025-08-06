// config.ts or config.js

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAwUoidZoMkLFMByBL89ty0jMUo9LF7DFM",
  authDomain: "futurefind-cc8f0.firebaseapp.com",
  databaseURL: "https://futurefind-cc8f0-default-rtdb.firebaseio.com",
  projectId: "futurefind-cc8f0",
  storageBucket: "futurefind-cc8f0.firebasestorage.app",
  messagingSenderId: "281294531748",
  appId: "1:281294531748:web:2ce378410f986d40624a31",
  measurementId: "G-DQ4K2J0LYN"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

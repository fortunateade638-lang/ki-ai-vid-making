import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB1s1lacayK7XzPSZBEqzp-DAulgIitMkQ",
  authDomain: "ki-ai-vid-making.firebaseapp.com",
  projectId: "ki-ai-vid-making",
  storageBucket: "ki-ai-vid-making.firebasestorage.app",
  messagingSenderId: "381803486521",
  appId: "1:381803486521:web:f394f7afe131385a7cdce8"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);

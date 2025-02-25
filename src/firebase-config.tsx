import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";

// Import the functions you need from the SDKs you need

const firebaseConfig = {
    apiKey: "AIzaSyDQEjq8UsnA-5PPmHn1uVfG0laC22z08v0",
    authDomain: "sparely-fa407.firebaseapp.com",
    projectId: "sparely-fa407",
    storageBucket: "sparely-fa407.firebasestorage.app",
    messagingSenderId: "903052315124",
    appId: "1:903052315124:web:5d90c26a6a6782001ad1a1",
    measurementId: "G-KC352R2Q3D"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);

export { app, analytics, auth };
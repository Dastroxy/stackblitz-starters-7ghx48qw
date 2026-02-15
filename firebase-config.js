import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import { getAuth, connectAuthEmulator } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js';
import { getFirestore, connectFirestoreEmulator } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js';

// REPLACE WITH YOUR ACTUAL FIREBASE CONFIG
const firebaseConfig = {
  apiKey: "AIzaSyDFuEDNdC-mIaoNnS0olnrAiRuXiFHGO28",
  authDomain: "one-night-werewolf-9d651.firebaseapp.com",
  projectId: "one-night-werewolf-9d651",
  storageBucket: "one-night-werewolf-9d651.firebasestorage.app",
  messagingSenderId: "947973359664",
  appId: "1:947973359664:web:d6624d8349f970e6d805f5"
};


let app;
let auth;
let db;

try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    console.log('Firebase initialized successfully');
} catch (error) {
    console.error('Firebase initialization error:', error);
}

export { auth, db };

import { auth } from './firebase-config.js';
import { signInAnonymously, signOut } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js';
import { getSessionId } from './session.js';

let currentUser = null;

export async function initAuth() {
    try {
        console.log('Starting auth initialization...');
        
        // Always create new anonymous user for this session
        if (auth.currentUser) {
            await signOut(auth);
        }
        
        const result = await signInAnonymously(auth);
        currentUser = result.user;
        console.log('Anonymous user created:', currentUser.uid);
        
        return currentUser;
    } catch (error) {
        console.error('Auth error:', error);
        throw error;
    }
}

export function getCurrentUser() {
    return currentUser;
}

export function getUserId() {
    // Use session ID instead of Firebase UID
    // This makes each tab unique even in same browser
    const sessionId = getSessionId();
    console.log('Using session ID:', sessionId);
    return sessionId;
}

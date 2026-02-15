// Generate unique session ID for this tab/window
function generateSessionId() {
  return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Get or create session ID for this tab
export function getSessionId() {
  // Use sessionStorage (unique per tab)
  let sessionId = sessionStorage.getItem('gameSessionId');
  
  if (!sessionId) {
      sessionId = generateSessionId();
      sessionStorage.setItem('gameSessionId', sessionId);
      console.log('Created new session ID:', sessionId);
  }
  
  return sessionId;
}

// Clear session (for leaving game)
export function clearSession() {
  sessionStorage.removeItem('gameSessionId');
}

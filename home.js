import { generateRoomCode, getRoomCodeFromURL, showNotification } from './helpers.js';
import { createRoom, joinRoom } from './firestore.js';
import { getUserId } from './auth.js';
import { startGameRouter } from './router.js';

export function renderHome() {
    // Check if joining via URL
    const roomCode = getRoomCodeFromURL();
    if (roomCode) {
        renderJoinFlow(roomCode);
        return;
    }

    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="container">
            <h1>🐺 One Night Werewolf</h1>
            <p style="text-align: center; opacity: 0.8; margin-bottom: 30px; font-size: 16px;">
                Online multiplayer social deduction game
            </p>
            
            <button id="createRoomBtn" style="font-size: 18px; padding: 20px;">
                🎮 Create New Room
            </button>
            
            <button id="joinRoomBtn" style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); font-size: 18px; padding: 20px;">
                🚪 Join Existing Room
            </button>
            
            <div style="margin-top: 30px; padding: 20px; background: rgba(255,255,255,0.05); border-radius: 10px; border: 1px solid rgba(255,255,255,0.1);">
                <h3 style="font-size: 16px; margin-bottom: 15px; color: #ffd700;">📖 How to Play:</h3>
                <ol style="font-size: 14px; opacity: 0.9; line-height: 2; padding-left: 20px;">
                    <li>One player creates a room</li>
                    <li>Share the 6-digit code with friends</li>
                    <li>Friends join using the code</li>
                    <li>Need at least 3 players to start</li>
                    <li>Host starts the game when ready</li>
                </ol>
            </div>
        </div>
    `;

    document.getElementById('createRoomBtn').onclick = handleCreateRoom;
    document.getElementById('joinRoomBtn').onclick = renderJoinForm;
}

async function handleCreateRoom() {
    const displayName = prompt('Enter your display name:');
    if (!displayName || displayName.trim() === '') {
        showNotification('Name is required!', 'error');
        return;
    }
    
    try {
        // Show loading
        const app = document.getElementById('app');
        app.innerHTML = `
            <div class="container">
                <div class="loading">
                    <h2>Creating room...</h2>
                    <div class="spinner"></div>
                </div>
            </div>
        `;
        
        const roomCode = generateRoomCode();
        const userId = getUserId();
        
        if (!userId) {
            showNotification('Authentication failed. Please refresh.', 'error');
            renderHome();
            return;
        }
        
        await createRoom(roomCode, userId);
        await joinRoom(roomCode, userId, displayName.trim());
        
        showNotification(`Room ${roomCode} created!`, 'success');
        startGameRouter(roomCode);
    } catch (error) {
        console.error('Create room error:', error);
        showNotification('Error: ' + error.message, 'error');
        setTimeout(() => renderHome(), 2000);
    }
}

function renderJoinForm() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="container">
            <h2>Join Room</h2>
            <p style="text-align: center; opacity: 0.8; margin-bottom: 20px;">
                Enter the 6-digit code shared by the host
            </p>
            
            <input 
                type="text" 
                id="roomCodeInput" 
                placeholder="ABC123" 
                maxlength="6"
                style="text-align: center; font-size: 24px; letter-spacing: 5px; text-transform: uppercase;"
            >
            
            <button id="joinBtn" style="font-size: 18px;">
                Join Room
            </button>
            
            <button id="backBtn" style="background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%);">
                ← Back
            </button>
        </div>
    `;

    const roomCodeInput = document.getElementById('roomCodeInput');
    
    // Auto-uppercase as user types
    roomCodeInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.toUpperCase();
    });

    // Join button handler
    document.getElementById('joinBtn').onclick = () => {
        const roomCode = roomCodeInput.value.trim().toUpperCase();
        if (!roomCode) {
            showNotification('Please enter a room code', 'error');
            return;
        }
        if (roomCode.length !== 6) {
            showNotification('Room code must be 6 characters', 'error');
            return;
        }
        renderJoinFlow(roomCode);
    };
    
    // Allow Enter key to submit
    roomCodeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('joinBtn').click();
        }
    });
    
    // Back button
    document.getElementById('backBtn').onclick = renderHome;
    
    // Auto-focus input
    roomCodeInput.focus();
}

function renderJoinFlow(roomCode) {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="container">
            <h2>Joining Room</h2>
            <p style="text-align: center; font-size: 28px; letter-spacing: 3px; color: #ffd700; margin: 20px 0;">
                ${roomCode}
            </p>
            
            <input 
                type="text" 
                id="displayNameInput" 
                placeholder="Enter Your Name"
                maxlength="20"
            >
            
            <button id="confirmJoinBtn" style="font-size: 18px;">
                Join Game
            </button>
            
            <button id="backBtn" style="background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%);">
                ← Back
            </button>
        </div>
    `;

    const displayNameInput = document.getElementById('displayNameInput');
    
    // Confirm join button
    document.getElementById('confirmJoinBtn').onclick = async () => {
        const displayName = displayNameInput.value.trim();
        if (!displayName) {
            showNotification('Please enter your name', 'error');
            return;
        }

        try {
            // Show loading
            const app = document.getElementById('app');
            app.innerHTML = `
                <div class="container">
                    <div class="loading">
                        <h2>Joining room...</h2>
                        <div class="spinner"></div>
                    </div>
                </div>
            `;
            
            const userId = getUserId();
            await joinRoom(roomCode, userId, displayName);
            
            showNotification('Joined successfully!', 'success');
            startGameRouter(roomCode);
        } catch (error) {
            console.error('Join room error:', error);
            showNotification('Error: ' + error.message, 'error');
            setTimeout(() => renderHome(), 2000);
        }
    };
    
    // Allow Enter key to submit
    displayNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('confirmJoinBtn').click();
        }
    });
    
    // Back button
    document.getElementById('backBtn').onclick = renderHome;
    
    // Auto-focus input
    displayNameInput.focus();
}

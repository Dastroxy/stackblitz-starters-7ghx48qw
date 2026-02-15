import { listenToPlayers, updateRoomPhase } from './firestore.js';
import { getUserId } from './auth.js';
import { showNotification } from './helpers.js';

let unsubscribePlayers = null;

export function renderLobby(roomCode) {
    const app = document.getElementById('app');
    const userId = getUserId();
    
    app.innerHTML = `
        <div class="container">
            <h1>🎮 Room: ${roomCode}</h1>
            
            <div style="background: rgba(255,255,255,0.05); padding: 15px; border-radius: 10px; margin: 20px 0;">
                <p style="font-size: 14px; margin-bottom: 10px; text-align: center;">📋 Share this code with friends:</p>
                <p style="font-size: 32px; font-weight: bold; letter-spacing: 5px; text-align: center; color: #ffd700;">
                    ${roomCode}
                </p>
            </div>
            
            <h2>Players (<span id="playerCount">0</span>)</h2>
            <ul id="playerList" class="player-list"></ul>
            
            <div id="hostControls"></div>
            
            <button id="leaveBtn" style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); margin-top: 20px;">
                Leave Room
            </button>
        </div>
    `;

    // Clean up previous listener
    if (unsubscribePlayers) {
        unsubscribePlayers();
    }

    // Listen to player changes
    unsubscribePlayers = listenToPlayers(roomCode, (players) => {
        updatePlayerList(players, roomCode, userId);
    });
    
    // Leave button handler
    document.getElementById('leaveBtn').onclick = () => {
        if (unsubscribePlayers) {
            unsubscribePlayers();
        }
        if (confirm('Are you sure you want to leave?')) {
            window.location.reload();
        }
    };
}

function updatePlayerList(players, roomCode, currentUserId) {
    const playerList = document.getElementById('playerList');
    const playerCount = document.getElementById('playerCount');
    const hostControls = document.getElementById('hostControls');
    
    if (!playerList) return;
    
    // Update player count
    if (playerCount) {
        playerCount.textContent = players.length;
    }
    
    // Find current user
    const currentPlayer = players.find(p => p.playerId === currentUserId);
    const isHost = currentPlayer?.isHost || false;
    
    // Sort players (host first)
    const sortedPlayers = [...players].sort((a, b) => {
        if (a.isHost) return -1;
        if (b.isHost) return 1;
        return a.joinedAt - b.joinedAt;
    });
    
    // Render player list
    playerList.innerHTML = sortedPlayers.map((p, index) => `
        <li class="player-item" style="display: flex; justify-content: space-between; align-items: center;">
            <span>
                ${index + 1}. ${p.displayName}
            </span>
            <span style="font-size: 20px;">
                ${p.isHost ? '👑' : ''}
            </span>
        </li>
    `).join('');
    
    // Show host controls
    if (!hostControls) return;
    
    if (isHost) {
        if (players.length >= 3) {
            hostControls.innerHTML = `
                <div style="background: rgba(102, 126, 234, 0.2); padding: 15px; border-radius: 10px; margin: 20px 0; border: 2px solid rgba(102, 126, 234, 0.5);">
                    <p style="font-size: 14px; margin-bottom: 5px;">✅ Ready to start!</p>
                    <p style="font-size: 12px; opacity: 0.8;">You have ${players.length} players</p>
                </div>
                <button id="startGameBtn" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); font-size: 18px; padding: 18px;">
                    🚀 Start Game
                </button>
            `;
            
            document.getElementById('startGameBtn').onclick = async () => {
                try {
                    await updateRoomPhase(roomCode, 'seating');
                    showNotification('Moving to seating selection!', 'success');
                } catch (error) {
                    console.error('Start game error:', error);
                    showNotification('Error: ' + error.message, 'error');
                }
            };
        } else {
            hostControls.innerHTML = `
                <div style="background: rgba(239, 68, 68, 0.2); padding: 15px; border-radius: 10px; margin: 20px 0; border: 2px solid rgba(239, 68, 68, 0.5);">
                    <p style="font-size: 14px;">⏳ Waiting for more players...</p>
                    <p style="font-size: 12px; opacity: 0.8;">Need at least 3 players to start</p>
                    <p style="font-size: 12px; opacity: 0.8;">Currently: ${players.length}/3</p>
                </div>
                <button disabled style="font-size: 18px; padding: 18px;">
                    🚀 Start Game
                </button>
            `;
        }
    } else {
        hostControls.innerHTML = `
            <div style="background: rgba(102, 126, 234, 0.2); padding: 15px; border-radius: 10px; margin: 20px 0; text-align: center; border: 2px solid rgba(102, 126, 234, 0.5);">
                <p style="font-size: 14px;">⏳ Waiting for host to start the game...</p>
                <p style="font-size: 12px; opacity: 0.7; margin-top: 5px;">The host will begin when ready</p>
            </div>
        `;
    }
}

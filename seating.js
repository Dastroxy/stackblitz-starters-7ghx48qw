import { listenToPlayers, listenToRoom, updatePlayerSeat, updateRoomPhase } from './firestore.js';
import { getUserId } from './auth.js';
import { showNotification } from './helpers.js';

let unsubscribePlayers = null;
let unsubscribeRoom = null;

export function renderSeating(roomCode) {
    const app = document.getElementById('app');
    const userId = getUserId();
    
    app.innerHTML = `
        <div class="container">
            <h2>🪑 Select Your Seat</h2>
            <p style="text-align: center; opacity: 0.8; margin-bottom: 20px; font-size: 14px;">
                Tap a seat to claim it
            </p>
            <div id="seatingArea" style="position: relative; width: 400px; height: 400px; margin: 30px auto;">
            </div>
            <div id="seatInfo" style="text-align: center; margin: 20px 0;"></div>
            <div id="hostControls"></div>
        </div>
    `;

    if (unsubscribePlayers) unsubscribePlayers();
    if (unsubscribeRoom) unsubscribeRoom();

    unsubscribePlayers = listenToPlayers(roomCode, (players) => {
        renderSeats(players, roomCode, userId);
        checkAllSeated(players, roomCode, userId);
    });
    
    unsubscribeRoom = listenToRoom(roomCode, (roomData) => {
        if (roomData.phase !== 'seating') {
            cleanup();
        }
    });
}

function renderSeats(players, roomCode, userId) {
    const seatingArea = document.getElementById('seatingArea');
    const seatInfo = document.getElementById('seatInfo');
    
    if (!seatingArea) return;
    
    const playerCount = players.length;
    const radius = 150;
    const centerX = 200;
    const centerY = 200;
    
    let seatsHTML = '';
    for (let i = 0; i < playerCount; i++) {
        const angle = (i * 2 * Math.PI / playerCount) - (Math.PI / 2);
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        
        const seatNumber = i + 1;
        const occupant = players.find(p => p.seatNumber === seatNumber);
        const isTaken = occupant !== undefined;
        const isCurrentUser = occupant?.playerId === userId;
        
        seatsHTML += `
            <button 
                class="seat-btn" 
                data-seat="${seatNumber}"
                style="
                    position: absolute;
                    left: ${x - 30}px;
                    top: ${y - 30}px;
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    border: 3px solid ${isTaken ? '#667eea' : '#ffd700'};
                    background: ${isTaken ? 'rgba(102, 126, 234, 0.6)' : 'rgba(255, 215, 0, 0.2)'};
                    color: white;
                    font-size: ${isTaken ? '10px' : '20px'};
                    font-weight: bold;
                    cursor: ${isTaken && !isCurrentUser ? 'not-allowed' : 'pointer'};
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                    padding: 5px;
                    transition: all 0.3s;
                "
                ${isTaken && !isCurrentUser ? 'disabled' : ''}
            >
                ${isTaken ? occupant.displayName : seatNumber}
            </button>
        `;
    }
    
    seatingArea.innerHTML = seatsHTML;
    
    document.querySelectorAll('.seat-btn:not([disabled])').forEach(btn => {
        btn.onclick = async () => {
            try {
                const seatNumber = parseInt(btn.dataset.seat);
                await updatePlayerSeat(roomCode, userId, seatNumber);
                showNotification('Seat selected!', 'success');
            } catch (error) {
                console.error(error);
                showNotification('Error selecting seat', 'error');
            }
        };
    });
    
    const currentPlayer = players.find(p => p.playerId === userId);
    if (seatInfo) {
        if (currentPlayer?.seatNumber) {
            seatInfo.innerHTML = `✅ You are seated at position ${currentPlayer.seatNumber}`;
        } else {
            seatInfo.innerHTML = `Please select a seat`;
        }
    }
}

function checkAllSeated(players, roomCode, userId) {
    const allSeated = players.every(p => p.seatNumber !== null && p.seatNumber !== undefined);
    const currentPlayer = players.find(p => p.playerId === userId);
    const isHost = currentPlayer?.isHost || false;
    
    const hostControls = document.getElementById('hostControls');
    if (!hostControls) return;
    
    const seatedCount = players.filter(p => p.seatNumber !== null).length;
    
    if (isHost) {
        if (allSeated) {
            hostControls.innerHTML = `
                <div style="background: rgba(16, 185, 129, 0.2); padding: 15px; border-radius: 10px; margin: 20px 0; border: 2px solid rgba(16, 185, 129, 0.5);">
                    <p style="font-size: 14px;">✅ All players are seated!</p>
                </div>
                <button id="continueBtn" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); font-size: 18px;">
                    Continue to Role Selection →
                </button>
            `;
            
            document.getElementById('continueBtn').onclick = async () => {
                try {
                    await updateRoomPhase(roomCode, 'roleSelection');
                    showNotification('Moving to role selection!', 'success');
                } catch (error) {
                    console.error(error);
                    showNotification('Error: ' + error.message, 'error');
                }
            };
        } else {
            hostControls.innerHTML = `
                <div style="background: rgba(239, 68, 68, 0.2); padding: 15px; border-radius: 10px; margin: 20px 0; border: 2px solid rgba(239, 68, 68, 0.5);">
                    <p style="font-size: 14px;">⏳ Waiting for players...</p>
                    <p style="font-size: 12px; opacity: 0.8;">Seated: ${seatedCount}/${players.length}</p>
                </div>
                <button disabled style="font-size: 18px;">
                    Continue to Role Selection →
                </button>
            `;
        }
    } else {
        hostControls.innerHTML = `
            <div style="background: rgba(102, 126, 234, 0.2); padding: 15px; border-radius: 10px; margin: 20px 0; border: 2px solid rgba(102, 126, 234, 0.5);">
                <p style="font-size: 14px;">${allSeated ? '✅ All seated!' : '⏳ Waiting for players...'}</p>
                <p style="font-size: 12px; opacity: 0.8;">Seated: ${seatedCount}/${players.length}</p>
            </div>
        `;
    }
}

function cleanup() {
    if (unsubscribePlayers) {
        unsubscribePlayers();
        unsubscribePlayers = null;
    }
    if (unsubscribeRoom) {
        unsubscribeRoom();
        unsubscribeRoom = null;
    }
}

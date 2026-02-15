import { listenToRoom, listenToPlayers, updateRoomPhase, getPlayers, getNightActions, updatePlayer } from './firestore.js';
import { getUserId } from './auth.js';
import { createInfoButtons } from './infoViewers.js';

let unsubscribeRoom = null;
let unsubscribePlayers = null;
let timerInterval = null;

export async function renderDiscussion(roomCode) {
    const app = document.getElementById('app');
    const userId = getUserId();
    
    // CRITICAL FIX: Reset readyToVote for current player
    await updatePlayer(roomCode, userId, { readyToVote: false });
    
    app.innerHTML = `
        <div class="container" style="padding-top: 80px;">
            <h2>💬 Discussion Phase</h2>
            
            <!-- CENTER CARDS SECTION -->
            <div id="centerCardsSection" style="margin: 20px 0;"></div>
            
            <!-- TIMER -->
            <div id="discussionTimer" style="text-align: center; margin: 30px 0;">
                <div style="font-size: 60px; font-weight: bold; color: #ffd700;" id="timeDisplay">5:00</div>
                <p style="font-size: 14px; opacity: 0.7; margin-top: 10px;">Time remaining</p>
            </div>
            
            <!-- SKIP TO VOTING -->
            <div style="margin: 30px 0;">
                <button id="skipToVoteBtn" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
                    ⏭️ Ready to Vote
                </button>
                <p id="skipCount" style="text-align: center; font-size: 12px; opacity: 0.7; margin-top: 10px;">
                    0/0 players ready
                </p>
            </div>
            
            <!-- DISCUSSION TIPS -->
            <div style="background: rgba(102, 126, 234, 0.2); padding: 20px; border-radius: 15px; margin: 20px 0;">
                <h3 style="text-align: center; margin-bottom: 15px;">💡 Discussion Tips</h3>
                <ul style="font-size: 14px; line-height: 1.8; opacity: 0.9; padding-left: 20px;">
                    <li>Share what you learned during the night</li>
                    <li>Ask questions to find inconsistencies</li>
                    <li>Pay attention to who stays quiet</li>
                    <li>Werewolves can lie about their roles!</li>
                </ul>
            </div>
        </div>
    `;
    
    createInfoButtons(roomCode);
    renderCenterCards();
    
    const skipBtn = document.getElementById('skipToVoteBtn');
    
    skipBtn.onclick = async () => {
        await updatePlayer(roomCode, userId, { readyToVote: true });
        skipBtn.disabled = true;
        skipBtn.textContent = '✅ You are ready!';
        skipBtn.style.opacity = '0.7';
    };
    
    if (unsubscribeRoom) unsubscribeRoom();
    if (unsubscribePlayers) unsubscribePlayers();
    
    // CRITICAL FIX: Listen to players collection for real-time updates
    unsubscribePlayers = listenToPlayers(roomCode, async (players) => {
        const readyCount = players.filter(p => p.readyToVote).length;
        const totalPlayers = players.length;
        
        const skipCountElement = document.getElementById('skipCount');
        if (skipCountElement) {
            skipCountElement.textContent = `${readyCount}/${totalPlayers} players ready`;
        }
        
        console.log('Ready check:', readyCount, '/', totalPlayers);
        
        // Check if all ready
        if (readyCount === totalPlayers && totalPlayers > 0) {
            console.log('All players ready, moving to voting...');
            cleanup();
            await updateRoomPhase(roomCode, 'voting');
        }
    });
    
    unsubscribeRoom = listenToRoom(roomCode, async (roomData) => {
        if (roomData.phase !== 'discussion') {
            cleanup();
            return;
        }
        
        if (roomData.discussionEndTime) {
            startTimer(roomData.discussionEndTime, roomCode);
        }
    });
}

function renderCenterCards() {
    const centerSection = document.getElementById('centerCardsSection');
    if (!centerSection) return;
    
    centerSection.innerHTML = `
        <div style="text-align: center;">
            <h3 style="font-size: 16px; margin-bottom: 15px; opacity: 0.8;">Center Cards</h3>
            <div style="display: flex; justify-content: center; gap: 15px; flex-wrap: wrap;">
                ${[1, 2, 3].map(num => `
                    <div style="
                        width: 80px; height: 120px; border-radius: 10px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        display: flex; align-items: center; justify-content: center;
                        font-size: 32px; font-weight: bold; color: white;
                        border: 3px solid rgba(255,215,0,0.3);
                        box-shadow: 0 5px 15px rgba(0,0,0,0.3);">
                        ${num}
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function startTimer(endTime, roomCode) {
    if (timerInterval) clearInterval(timerInterval);
    
    timerInterval = setInterval(async () => {
        const now = new Date().getTime();
        const end = new Date(endTime.seconds * 1000).getTime();
        const remaining = end - now;
        
        if (remaining <= 0) {
            clearInterval(timerInterval);
            await updateRoomPhase(roomCode, 'voting');
            return;
        }
        
        const minutes = Math.floor(remaining / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);
        const display = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        const timeDisplay = document.getElementById('timeDisplay');
        if (timeDisplay) {
            timeDisplay.textContent = display;
            if (remaining < 30000) {
                timeDisplay.style.color = '#ef4444';
                timeDisplay.style.animation = 'pulse 1s infinite';
            }
        }
    }, 1000);
}

function cleanup() {
    if (unsubscribeRoom) {
        unsubscribeRoom();
        unsubscribeRoom = null;
    }
    if (unsubscribePlayers) {
        unsubscribePlayers();
        unsubscribePlayers = null;
    }
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

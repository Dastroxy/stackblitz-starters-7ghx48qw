import { listenToPlayers, updatePlayer, updateRoomPhase, getPlayers } from './firestore.js';
import { getUserId } from './auth.js';
import { showNotification } from './helpers.js';

let unsubscribePlayers = null;

export function renderRoleReveal(roomCode) {
    const app = document.getElementById('app');
    const userId = getUserId();
    
    app.innerHTML = `
        <div class="container">
            <h2>🎴 Your Secret Role</h2>
            <div id="roleRevealContent">
                <div style="text-align: center; padding: 40px 20px;">
                    <p style="font-size: 16px; margin-bottom: 30px;">Tap the card to reveal your role</p>
                    <button id="revealCardBtn" style="
                        width: 200px;
                        height: 280px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        border-radius: 15px;
                        border: 3px solid rgba(255, 215, 0, 0.5);
                        font-size: 60px;
                        cursor: pointer;
                        transition: transform 0.3s;
                        box-shadow: 0 10px 30px rgba(0,0,0,0.5);
                    " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
                        🎴
                    </button>
                </div>
            </div>
            <div id="readyStatus"></div>
        </div>
    `;

    if (unsubscribePlayers) {
        unsubscribePlayers();
    }

    unsubscribePlayers = listenToPlayers(roomCode, (players) => {
        updateReadyStatus(players);
    });

    document.getElementById('revealCardBtn').onclick = async () => {
        await revealRole(roomCode, userId);
    };
}

async function revealRole(roomCode, userId) {
    try {
        const players = await getPlayers(roomCode);
        const currentPlayer = players.find(p => p.playerId === userId);
        
        if (!currentPlayer || !currentPlayer.originalRole) {
            showNotification('Error: Role not assigned', 'error');
            return;
        }

        const roleRevealContent = document.getElementById('roleRevealContent');
        roleRevealContent.innerHTML = `
            <div style="text-align: center; padding: 40px 20px;">
                <div style="
                    width: 200px;
                    height: 280px;
                    background: linear-gradient(135deg, #ffd700 0%, #ffa500 100%);
                    border-radius: 15px;
                    border: 3px solid rgba(255, 215, 0, 1);
                    margin: 0 auto 30px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 10px 40px rgba(255, 215, 0, 0.5);
                    animation: cardFlip 0.6s;
                ">
                    <div style="font-size: 48px; margin-bottom: 15px;">🎭</div>
                    <div style="font-size: 24px; font-weight: bold; color: #1a1a2e;">${currentPlayer.originalRole}</div>
                </div>
                
                <p style="font-size: 14px; opacity: 0.8; margin-bottom: 20px;">
                    Remember your role!
                </p>
                
                <button id="readyBtn" style="
                    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                    font-size: 18px;
                    padding: 15px 40px;
                ">
                    ✅ I'm Ready
                </button>
            </div>
            
            <style>
                @keyframes cardFlip {
                    0% { transform: rotateY(0deg); }
                    50% { transform: rotateY(90deg); }
                    100% { transform: rotateY(0deg); }
                }
            </style>
        `;

        document.getElementById('readyBtn').onclick = async () => {
            await updatePlayer(roomCode, userId, { isReady: true });
            showNotification('Waiting for other players...', 'info');
            
            document.getElementById('readyBtn').disabled = true;
            document.getElementById('readyBtn').style.opacity = '0.5';
            document.getElementById('readyBtn').innerHTML = '✅ Ready!';
        };

    } catch (error) {
        console.error('Error revealing role:', error);
        showNotification('Error revealing role', 'error');
    }
}

async function updateReadyStatus(players) {
    const readyStatus = document.getElementById('readyStatus');
    if (!readyStatus) return;

    const readyCount = players.filter(p => p.isReady).length;
    const totalCount = players.length;
    const allReady = readyCount === totalCount;

    readyStatus.innerHTML = `
        <div style="
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(26, 26, 46, 0.95);
            padding: 15px 30px;
            border-radius: 15px;
            border: 2px solid rgba(102, 126, 234, 0.5);
            backdrop-filter: blur(10px);
            text-align: center;
        ">
            <p style="font-size: 14px;">
                ${allReady ? '✅ Everyone is ready!' : `⏳ Ready: ${readyCount}/${totalCount}`}
            </p>
            ${allReady ? '<p style="font-size: 12px; opacity: 0.7; margin-top: 5px;">Starting night phase...</p>' : ''}
        </div>
    `;

    if (allReady) {
        const roomCode = players[0]?.roomCode;
        if (roomCode) {
            setTimeout(async () => {
                await updateRoomPhase(roomCode, 'night');
            }, 2000);
        }
    }
}

function cleanup() {
    if (unsubscribePlayers) {
        unsubscribePlayers();
        unsubscribePlayers = null;
    }
}

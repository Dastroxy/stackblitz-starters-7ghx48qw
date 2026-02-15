import { listenToPlayers, listenToRoom, selectRoles, updateRoomPhase, getPlayers, updatePlayer, updateRoom, initializeNightPhase } from './firestore.js';
import { getUserId } from './auth.js';
import { ALL_ROLES, TEAM_COLORS, ROLE_INFO, WAKE_ORDER } from './constants.js';
import { showNotification } from './helpers.js';

let unsubscribePlayers = null;
let unsubscribeRoom = null;
let selectedRoles = [];
let playerCount = 0;
let isHost = false;

export function renderRoleSelection(roomCode) {
    // CRITICAL FIX: Clean up old listeners FIRST
    if (unsubscribePlayers) {
        unsubscribePlayers();
        unsubscribePlayers = null;
    }
    if (unsubscribeRoom) {
        unsubscribeRoom();
        unsubscribeRoom = null;
    }
    
    const app = document.getElementById('app');
    const userId = getUserId();
    
    app.innerHTML = `
        <div class="container">
            <h2>🎭 Select Roles</h2>
            <div id="selectionInfo"></div>
            <div id="roleSelectionContent"></div>
        </div>
        
        <button id="infoBtn" class="floating-button" style="display: none;" title="View Selected Roles">
            ℹ️
        </button>
        
        <div id="infoModal" style="display: none;"></div>
    `;

    unsubscribePlayers = listenToPlayers(roomCode, (players) => {
        playerCount = players.length;
        const currentPlayer = players.find(p => p.playerId === userId);
        isHost = currentPlayer?.isHost || false;
        renderRoleSelectionUI(roomCode);
    });
    
    unsubscribeRoom = listenToRoom(roomCode, (roomData) => {
        if (roomData.selectedRoles && roomData.selectedRoles.length > 0) {
            selectedRoles = roomData.selectedRoles;
            renderRoleSelectionUI(roomCode);
        }
    });
}

function renderRoleSelectionUI(roomCode) {
    const selectionInfo = document.getElementById('selectionInfo');
    const roleSelectionContent = document.getElementById('roleSelectionContent');
    const infoBtn = document.getElementById('infoBtn');
    
    if (!selectionInfo || !roleSelectionContent) return;
    
    const required = playerCount + 3;
    const selected = selectedRoles.length;
    
    if (!isHost) {
        selectionInfo.innerHTML = `
            <div style="background: rgba(102, 126, 234, 0.2); padding: 20px; border-radius: 10px; text-align: center; margin: 20px 0;">
                <p style="font-size: 16px;">👀 Host is selecting roles...</p>
                <p style="font-size: 14px; opacity: 0.8; margin-top: 10px;">Selected: <strong style="color: ${selected === required ? '#10b981' : '#ffd700'}">${selected}/${required}</strong></p>
            </div>
        `;
    } else {
        selectionInfo.innerHTML = `
            <div style="background: rgba(255,255,255,0.05); padding: 15px; border-radius: 10px; margin-bottom: 20px;">
                <p style="text-align: center; font-size: 14px;">
                    Players: <strong>${playerCount}</strong> | 
                    Selected: <strong style="color: ${selected === required ? '#10b981' : '#ffd700'}">${selected}/${required}</strong>
                </p>
                <p style="text-align: center; font-size: 12px; opacity: 0.7; margin-top: 5px;">
                    Select exactly ${required} roles (${playerCount} for players + 3 for center)
                </p>
            </div>
        `;
    }
    
    const expansions = { 'Base': [], 'Daybreak': [], 'Vampire': [], 'Alien': [], 'Bonus': [] };
    ALL_ROLES.forEach(role => expansions[role.expansion].push(role));
    
    let rolesHTML = '';
    
    for (const [expansion, roles] of Object.entries(expansions)) {
        if (roles.length === 0) continue;
        
        rolesHTML += `
            <div style="margin-bottom: 30px;">
                <h3 style="font-size: 16px; margin-bottom: 15px; color: #ffd700;">${expansion}</h3>
                <div class="role-grid">
                    ${roles.map(role => {
                        const isSelected = selectedRoles.includes(role.name);
                        const color = TEAM_COLORS[role.team];
                        return `
                            <div class="role-card ${isSelected ? 'selected' : ''}" data-role="${role.name}"
                                style="border-color: ${color}; ${isSelected ? `background: ${color}40; transform: scale(1.05);` : ''}
                                ${!isHost ? 'pointer-events: none; opacity: 0.7;' : ''}">
                                <div style="font-size: 14px; font-weight: bold; margin-bottom: 5px;">${role.name}</div>
                                <div style="font-size: 10px; opacity: 0.7;">${role.team}</div>
                                ${isSelected ? '<div style="font-size: 20px; margin-top: 5px;">✓</div>' : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    roleSelectionContent.innerHTML = `
        <div style="padding-bottom: 150px;">
            ${rolesHTML}
        </div>
        
        ${isHost ? `
        <div style="position: fixed; bottom: 0; left: 0; right: 0; z-index: 100;
            background: linear-gradient(180deg, transparent 0%, rgba(26, 26, 46, 0.98) 20%);
            padding: 20px 20px 30px 20px; backdrop-filter: blur(10px);
            box-shadow: 0 -10px 40px rgba(0,0,0,0.5);">
            <div style="max-width: 500px; margin: 0 auto;">
                <p style="text-align: center; font-size: 12px; margin-bottom: 10px; opacity: 0.8;">
                    Selected: <strong style="color: ${selected === required ? '#10b981' : '#ffd700'}">${selected}/${required}</strong>
                </p>
                <button id="startGameBtn" ${selected !== required ? 'disabled' : ''}
                    style="width: 100%; font-size: 18px; padding: 18px; 
                    ${selected === required ? 'background: linear-gradient(135deg, #10b981 0%, #059669 100%);' : ''}">
                    ${selected === required ? '🚀 Start Game' : `Select ${required - selected} more role(s)`}
                </button>
            </div>
        </div>
        ` : ''}
    `;
    
    if (isHost) {
        document.querySelectorAll('.role-card').forEach(card => {
            card.onclick = () => toggleRole(card.dataset.role, required, roomCode);
        });
        
        const startBtn = document.getElementById('startGameBtn');
        if (startBtn && !startBtn.disabled) {
            startBtn.onclick = () => handleStartGame(roomCode);
        }
    }
    
    if (selected > 0 && infoBtn) {
        infoBtn.style.display = 'flex';
        infoBtn.onclick = () => toggleInfoModal();
    }
}

async function toggleRole(roleName, required, roomCode) {
    const index = selectedRoles.indexOf(roleName);
    
    if (index > -1) {
        selectedRoles.splice(index, 1);
    } else {
        if (selectedRoles.length < required) {
            selectedRoles.push(roleName);
        } else {
            showNotification(`Already selected ${required} roles!`, 'error');
            return;
        }
    }
    
    await selectRoles(roomCode, selectedRoles);
    renderRoleSelectionUI(roomCode);
}

async function handleStartGame(roomCode) {
    try {
        const masonCount = selectedRoles.filter(r => r === 'Mason').length;
        if (masonCount === 1) {
            showNotification('Mason must be selected twice or not at all!', 'error');
            return;
        }
        
        await selectRoles(roomCode, selectedRoles);
        showNotification('Roles selected! Dealing cards...', 'success');
        
        const players = await getPlayers(roomCode);
        const shuffledRoles = shuffleArray([...selectedRoles]);
        
        const playerRoles = shuffledRoles.slice(0, players.length);
        const centerCards = [
            { position: 1, role: shuffledRoles[players.length] },
            { position: 2, role: shuffledRoles[players.length + 1] },
            { position: 3, role: shuffledRoles[players.length + 2] }
        ];
        
        for (let i = 0; i < players.length; i++) {
            await updatePlayer(roomCode, players[i].playerId, {
                originalRole: playerRoles[i],
                currentRole: playerRoles[i]
            });
        }
        
        await updateRoom(roomCode, { centerCards });
        
        console.log('Roles dealt:', { players: playerRoles, center: centerCards });
        
        const wakeOrder = calculateWakeOrder(selectedRoles);
        await initializeNightPhase(roomCode, wakeOrder);
        
        setTimeout(async () => {
            await updateRoomPhase(roomCode, 'roleReveal');
        }, 1500);
        
    } catch (error) {
        console.error('Start game error:', error);
        showNotification('Error: ' + error.message, 'error');
    }
}

function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

function calculateWakeOrder(selectedRoles) {
    const order = [];
    WAKE_ORDER.forEach(entry => {
        entry.roles.forEach(role => {
            if (selectedRoles.includes(role) && !order.includes(role)) {
                order.push(role);
            }
        });
    });
    return order;
}

function toggleInfoModal() {
    const modal = document.getElementById('infoModal');
    const isVisible = modal.style.display !== 'none';
    
    if (!isVisible) {
        modal.style.display = 'block';
        modal.innerHTML = `
            <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8);
                display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px;"
                onclick="this.parentElement.style.display='none';">
                <div style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); border-radius: 20px;
                    padding: 30px; max-width: 500px; max-height: 80vh; overflow-y: auto; border: 2px solid rgba(255,215,0,0.3);"
                    onclick="event.stopPropagation();">
                    <h2 style="text-align: center; margin-bottom: 20px; color: #ffd700;">Selected Roles (${selectedRoles.length})</h2>
                    <div style="display: flex; flex-direction: column; gap: 10px;">
                        ${selectedRoles.map(roleName => {
                            const role = ALL_ROLES.find(r => r.name === roleName);
                            const color = TEAM_COLORS[role.team];
                            const info = ROLE_INFO[roleName] || 'No description available.';
                            return `
                                <div style="background: rgba(255,255,255,0.05); padding: 15px; border-radius: 10px; border-left: 4px solid ${color};">
                                    <div style="font-weight: bold; margin-bottom: 5px;">${roleName}</div>
                                    <div style="font-size: 12px; opacity: 0.7; margin-bottom: 8px;">Team: ${role.team}</div>
                                    <div style="font-size: 12px; line-height: 1.4;">${info}</div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                    <button onclick="document.getElementById('infoModal').style.display='none';"
                        style="width: 100%; margin-top: 20px; background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%);">
                        Close
                    </button>
                </div>
            </div>
        `;
    } else {
        modal.style.display = 'none';
    }
}

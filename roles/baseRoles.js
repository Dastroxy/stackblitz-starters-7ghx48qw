import { db } from '../firebase-config.js';
import { ref, update, get } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js';
import { completeAction } from '../night.js';
export async function renderBaseRole(role, roomCode, userId, players, currentPlayer) {
    const container = document.getElementById('night-action-container');
    
    switch(role) {
        case 'Doppelgänger':
            await renderDoppelganger(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Werewolf':
            await renderWerewolf(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Minion':
            await renderMinion(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Mason':
            await renderMason(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Seer':
            await renderSeer(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Robber':
            await renderRobber(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Troublemaker':
            await renderTroublemaker(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Drunk':
            await renderDrunk(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Insomniac':
            await renderInsomniac(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Hunter':
        case 'Tanner':
        case 'Villager':
            renderNoAction(container, role, roomCode, userId);
            break;
    }
}

async function renderDoppelganger(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>👥 Doppelgänger</h2>
            <p>Choose a player to view and copy their role.</p>
            <div id="player-selection" class="player-grid"></div>
        </div>
    `;
    
    const playerGrid = document.getElementById('player-selection');
    
    Object.entries(players).forEach(([id, player]) => {
        if (id !== userId) {
            const playerBtn = document.createElement('button');
            playerBtn.className = 'player-select-btn';
            playerBtn.textContent = player.name;
            playerBtn.onclick = async () => {
                const viewedRole = player.role;
                await update(ref(db, `rooms/${roomCode}/players/${userId}`), { 
                    role: 'Doppelgänger',
                    doppelgangerRole: viewedRole
                });
                
                playerBtn.textContent = `${player.name} - ${viewedRole}`;
                playerBtn.style.background = '#2196F3';
                await logNightAction(roomCode, `${currentPlayer.name} (Doppelgänger) viewed ${player.name} and became ${viewedRole}`);
                setTimeout(() => completeAction(roomCode, userId), 2500);
            };
            playerGrid.appendChild(playerBtn);
        }
    });
}

async function renderWerewolf(container, roomCode, userId, players, currentPlayer) {
    const werewolves = Object.entries(players)
        .filter(([id, p]) => (p.role === 'Werewolf' || p.role.includes('Wolf')) && id !== userId)
        .map(([id, p]) => p.name);
    
    if (werewolves.length > 0) {
        container.innerHTML = `
            <div class="role-action-card">
                <h2>🐺 Werewolf</h2>
                <p>Your fellow werewolves are:</p>
                <div class="allies-list">
                    ${werewolves.map(name => `<div class="ally-name">🐺 ${name}</div>`).join('')}
                </div>
            </div>
        `;
        setTimeout(() => completeAction(roomCode, userId), 3000);
    } else {
        container.innerHTML = `
            <div class="role-action-card">
                <h2>🐺 Lone Werewolf</h2>
                <p>You are alone. You may look at one center card.</p>
                <div id="center-cards" class="center-cards-grid"></div>
            </div>
        `;
        
        const centerGrid = document.getElementById('center-cards');
        for (let i = 0; i < 3; i++) {
            const cardBtn = document.createElement('button');
            cardBtn.className = 'center-card-btn';
            cardBtn.textContent = `Center Card ${i + 1}`;
            cardBtn.onclick = async () => {
                const snapshot = await get(ref(db, `rooms/${roomCode}/centerCards`));
                const centerCards = snapshot.val();
                cardBtn.textContent = centerCards[i];
                cardBtn.style.background = '#2196F3';
                await logNightAction(roomCode, `${currentPlayer.name} (Lone Wolf) viewed center card ${i + 1}`);
                setTimeout(() => completeAction(roomCode, userId), 2000);
            };
            centerGrid.appendChild(cardBtn);
        }
    }
}

async function renderMinion(container, roomCode, userId, players, currentPlayer) {
    const werewolves = Object.entries(players)
        .filter(([id, p]) => p.role === 'Werewolf' || p.role.includes('Wolf'))
        .map(([id, p]) => p.name);
    
    container.innerHTML = `
        <div class="role-action-card">
            <h2>😈 Minion</h2>
            <p>The werewolves are:</p>
            <div class="allies-list">
                ${werewolves.length > 0 
                    ? werewolves.map(name => `<div class="ally-name">🐺 ${name}</div>`).join('')
                    : '<p style="color: #ff9800;">No werewolves in play. You must get someone else killed!</p>'}
            </div>
        </div>
    `;
    setTimeout(() => completeAction(roomCode, userId), 3000);
}

async function renderMason(container, roomCode, userId, players, currentPlayer) {
    const masons = Object.entries(players)
        .filter(([id, p]) => p.role === 'Mason' && id !== userId)
        .map(([id, p]) => p.name);
    
    container.innerHTML = `
        <div class="role-action-card">
            <h2>🔨 Mason</h2>
            ${masons.length > 0 
                ? `<p>Your fellow Mason is:</p>
                   <div class="allies-list">
                       <div class="ally-name">🔨 ${masons[0]}</div>
                   </div>`
                : '<p style="color: #ff9800;">The other Mason card is in the center.</p>'}
        </div>
    `;
    setTimeout(() => completeAction(roomCode, userId), 3000);
}

async function renderSeer(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>🔮 Seer</h2>
            <p>Look at another player's card OR two center cards.</p>
            <button id="view-player" class="action-btn">View Player Card</button>
            <button id="view-center" class="action-btn">View 2 Center Cards</button>
            <div id="selection-area"></div>
        </div>
    `;
    
    document.getElementById('view-player').onclick = () => showPlayerSelection();
    document.getElementById('view-center').onclick = () => showCenterSelection();
    
    function showPlayerSelection() {
        const selectionArea = document.getElementById('selection-area');
        selectionArea.innerHTML = '<div id="player-selection" class="player-grid"></div>';
        const playerGrid = document.getElementById('player-selection');
        
        Object.entries(players).forEach(([id, player]) => {
            if (id !== userId) {
                const playerBtn = document.createElement('button');
                playerBtn.className = 'player-select-btn';
                playerBtn.textContent = player.name;
                playerBtn.onclick = async () => {
                    playerBtn.textContent = `${player.name} - ${player.role}`;
                    playerBtn.style.background = '#2196F3';
                    await logNightAction(roomCode, `${currentPlayer.name} (Seer) viewed ${player.name}'s card`);
                    setTimeout(() => completeAction(roomCode, userId), 2000);
                };
                playerGrid.appendChild(playerBtn);
            }
        });
    }
    
    function showCenterSelection() {
        const selectionArea = document.getElementById('selection-area');
        selectionArea.innerHTML = '<div id="center-cards" class="center-cards-grid"></div>';
        const centerGrid = document.getElementById('center-cards');
        
        let viewCount = 0;
        for (let i = 0; i < 3; i++) {
            const cardBtn = document.createElement('button');
            cardBtn.className = 'center-card-btn';
            cardBtn.textContent = `Center Card ${i + 1}`;
            cardBtn.onclick = async () => {
                const snapshot = await get(ref(db, `rooms/${roomCode}/centerCards`));
                const centerCards = snapshot.val();
                cardBtn.textContent = centerCards[i];
                cardBtn.style.background = '#2196F3';
                cardBtn.disabled = true;
                viewCount++;
                
                if (viewCount === 2) {
                    await logNightAction(roomCode, `${currentPlayer.name} (Seer) viewed 2 center cards`);
                    setTimeout(() => completeAction(roomCode, userId), 2000);
                }
            };
            centerGrid.appendChild(cardBtn);
        }
    }
}

async function renderRobber(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>🥷 Robber</h2>
            <p>Steal another player's card and look at your new role.</p>
            <div id="player-selection" class="player-grid"></div>
        </div>
    `;
    
    const playerGrid = document.getElementById('player-selection');
    
    Object.entries(players).forEach(([id, player]) => {
        if (id !== userId) {
            const playerBtn = document.createElement('button');
            playerBtn.className = 'player-select-btn';
            playerBtn.textContent = player.name;
            playerBtn.onclick = async () => {
                const myRole = currentPlayer.role;
                const theirRole = player.role;
                
                await update(ref(db, `rooms/${roomCode}/players/${userId}`), { role: theirRole });
                await update(ref(db, `rooms/${roomCode}/players/${id}`), { role: myRole });
                
                playerBtn.textContent = `Stole from ${player.name} - You are now ${theirRole}`;
                playerBtn.style.background = '#4CAF50';
                await logNightAction(roomCode, `${currentPlayer.name} (Robber) stole ${player.name}'s card`);
                setTimeout(() => completeAction(roomCode, userId), 2500);
            };
            playerGrid.appendChild(playerBtn);
        }
    });
}

async function renderTroublemaker(container, roomCode, userId, players, currentPlayer) {
    let firstSelection = null;
    
    container.innerHTML = `
        <div class="role-action-card">
            <h2>😈 Troublemaker</h2>
            <p>Switch two other players' cards (without looking at them).</p>
            <div id="player-selection" class="player-grid"></div>
        </div>
    `;
    
    const playerGrid = document.getElementById('player-selection');
    
    Object.entries(players).forEach(([id, player]) => {
        if (id !== userId) {
            const playerBtn = document.createElement('button');
            playerBtn.className = 'player-select-btn';
            playerBtn.textContent = player.name;
            playerBtn.onclick = async () => {
                if (!firstSelection) {
                    firstSelection = { id, name: player.name, role: player.role };
                    playerBtn.style.background = '#FF9800';
                    playerBtn.textContent = `${player.name} ✓`;
                } else {
                    const secondSelection = { id, name: player.name, role: player.role };
                    
                    await update(ref(db, `rooms/${roomCode}/players/${firstSelection.id}`), { role: secondSelection.role });
                    await update(ref(db, `rooms/${roomCode}/players/${secondSelection.id}`), { role: firstSelection.role });
                    
                    playerBtn.style.background = '#4CAF50';
                    await logNightAction(roomCode, `${currentPlayer.name} (Troublemaker) swapped ${firstSelection.name} and ${secondSelection.name}`);
                    setTimeout(() => completeAction(roomCode, userId), 1500);
                }
            };
            playerGrid.appendChild(playerBtn);
        }
    });
}

async function renderDrunk(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>🍺 Drunk</h2>
            <p>Exchange your card with a center card (without looking at it).</p>
            <div id="center-cards" class="center-cards-grid"></div>
        </div>
    `;
    
    const centerGrid = document.getElementById('center-cards');
    
    for (let i = 0; i < 3; i++) {
        const cardBtn = document.createElement('button');
        cardBtn.className = 'center-card-btn';
        cardBtn.textContent = `Center Card ${i + 1}`;
        cardBtn.onclick = async () => {
            const snapshot = await get(ref(db, `rooms/${roomCode}/centerCards`));
            const centerCards = snapshot.val();
            const myRole = currentPlayer.role;
            const centerRole = centerCards[i];
            
            centerCards[i] = myRole;
            await update(ref(db, `rooms/${roomCode}`), { centerCards });
            await update(ref(db, `rooms/${roomCode}/players/${userId}`), { role: centerRole });
            
            cardBtn.style.background = '#4CAF50';
            cardBtn.textContent = `✓ Swapped with Card ${i + 1}`;
            await logNightAction(roomCode, `${currentPlayer.name} (Drunk) swapped with center card ${i + 1}`);
            setTimeout(() => completeAction(roomCode, userId), 1500);
        };
        centerGrid.appendChild(cardBtn);
    }
}

async function renderInsomniac(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>😴 Insomniac</h2>
            <p>You wake up to check your card...</p>
            <div style="margin-top: 20px;">
                <p style="font-size: 24px; color: #2196F3;">Your current role: <strong>${currentPlayer.role}</strong></p>
            </div>
        </div>
    `;
    setTimeout(() => completeAction(roomCode, userId), 3000);
}

function renderNoAction(container, role, roomCode, userId) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>${role}</h2>
            <p>You have no night action.</p>
        </div>
    `;
    setTimeout(() => completeAction(roomCode, userId), 2000);
}

async function logNightAction(roomCode, action) {
    const logsRef = ref(db, `rooms/${roomCode}/nightLogs`);
    const snapshot = await get(logsRef);
    const logs = snapshot.val() || [];
    logs.push(action);
    await update(ref(db, `rooms/${roomCode}`), { nightLogs: logs });
}

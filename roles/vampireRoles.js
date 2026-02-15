import { db } from '../firebase-config.js';
import { ref, update, get } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js';
import { completeAction } from '../night.js';
import { applyMark, getMark, getMarkedPlayers } from '../systems/marksSystem.js';
export async function renderVampireRole(role, roomCode, userId, players, currentPlayer) {
    const container = document.getElementById('night-action-container');
    
    switch(role) {
        case 'Copycat':
            await renderCopycat(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Vampire':
            await renderVampire(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Master':
            await renderMaster(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Count':
            await renderCount(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Renfield':
            await renderRenfield(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Cupid':
            await renderCupid(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Diseased':
            await renderDiseased(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Instigator':
            await renderInstigator(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Priest':
            await renderPriest(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Assassin':
            await renderAssassin(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Apprentice Assassin':
            await renderApprenticeAssassin(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Marksman':
            await renderMarksman(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Pickpocket':
            await renderPickpocket(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Gremlin':
            await renderGremlin(container, roomCode, userId, players, currentPlayer);
            break;
    }
}

// COPYCAT - Views center card and becomes that role
async function renderCopycat(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>🎭 Copycat</h2>
            <p>View a center card and become that role. You will wake up during that role's turn.</p>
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
            const copiedRole = centerCards[i];
            
            await update(ref(db, `rooms/${roomCode}/players/${userId}`), { 
                role: 'Copycat',
                copycatRole: copiedRole
            });
            
            cardBtn.textContent = `${copiedRole}`;
            cardBtn.style.background = '#2196F3';
            await logNightAction(roomCode, `${currentPlayer.name} (Copycat) copied ${copiedRole}`);
            setTimeout(() => completeAction(roomCode, userId), 2500);
        };
        centerGrid.appendChild(cardBtn);
    }
}

// VAMPIRE - Marks a non-vampire player
async function renderVampire(container, roomCode, userId, players, currentPlayer) {
    const vampires = Object.entries(players)
        .filter(([id, p]) => (p.role === 'Vampire' || p.role === 'Master') && id !== userId)
        .map(([id, p]) => p.name);
    
    container.innerHTML = `
        <div class="role-action-card">
            <h2>🧛 Vampire</h2>
            ${vampires.length > 0 
                ? `<p>Your fellow vampires are:</p>
                   <div class="allies-list">
                       ${vampires.map(name => `<div class="ally-name">🧛 ${name}</div>`).join('')}
                   </div>`
                : '<p>You are the only vampire.</p>'}
            <p style="margin-top: 20px;">Select a non-vampire player to give the Mark of the Vampire:</p>
            <div id="player-selection" class="player-grid"></div>
        </div>
    `;

    const playerGrid = document.getElementById('player-selection');

    Object.entries(players).forEach(([id, player]) => {
        if (player.role !== 'Vampire' && player.role !== 'Master' && player.role !== 'Count') {
            const playerBtn = document.createElement('button');
            playerBtn.className = 'player-select-btn';
            playerBtn.textContent = player.name;
            playerBtn.onclick = async () => {
                await applyMark(roomCode, id, 'Mark of the Vampire');
                await logNightAction(roomCode, `Vampires marked ${player.name} with Mark of the Vampire`);
                playerBtn.style.background = '#ff5252';
                playerBtn.textContent = `✓ ${player.name} Marked`;
                setTimeout(() => completeAction(roomCode, userId), 1500);
            };
            playerGrid.appendChild(playerBtn);
        }
    });
}

// MASTER - Wakes with vampires
async function renderMaster(container, roomCode, userId, players, currentPlayer) {
    const vampires = Object.entries(players)
        .filter(([id, p]) => (p.role === 'Vampire' || p.role === 'Master') && id !== userId)
        .map(([id, p]) => p.name);
    
    container.innerHTML = `
        <div class="role-action-card">
            <h2>👑 Master</h2>
            <p>You are the Master vampire!</p>
            ${vampires.length > 0 
                ? `<div class="allies-list">
                       ${vampires.map(name => `<div class="ally-name">🧛 ${name}</div>`).join('')}
                   </div>`
                : '<p>You are the only vampire.</p>'}
            <p style="color: #4CAF50; margin-top: 20px;">If at least 1 vampire votes for you, you cannot be killed!</p>
            <p>Select a non-vampire player to give the Mark of the Vampire:</p>
            <div id="player-selection" class="player-grid"></div>
        </div>
    `;

    const playerGrid = document.getElementById('player-selection');

    Object.entries(players).forEach(([id, player]) => {
        if (player.role !== 'Vampire' && player.role !== 'Master' && player.role !== 'Count') {
            const playerBtn = document.createElement('button');
            playerBtn.className = 'player-select-btn';
            playerBtn.textContent = player.name;
            playerBtn.onclick = async () => {
                await applyMark(roomCode, id, 'Mark of the Vampire');
                await logNightAction(roomCode, `Vampires marked ${player.name} with Mark of the Vampire`);
                playerBtn.style.background = '#ff5252';
                playerBtn.textContent = `✓ ${player.name} Marked`;
                setTimeout(() => completeAction(roomCode, userId), 1500);
            };
            playerGrid.appendChild(playerBtn);
        }
    });
}

// COUNT - Places Mark of Fear
async function renderCount(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>🎩 Count</h2>
            <p>Place the Mark of Fear on any non-vampire player. They cannot perform their night action.</p>
            <div id="player-selection" class="player-grid"></div>
        </div>
    `;

    const playerGrid = document.getElementById('player-selection');

    Object.entries(players).forEach(([id, player]) => {
        if (player.role !== 'Vampire' && player.role !== 'Master' && player.role !== 'Count') {
            const playerBtn = document.createElement('button');
            playerBtn.className = 'player-select-btn';
            playerBtn.textContent = player.name;
            playerBtn.onclick = async () => {
                await applyMark(roomCode, id, 'Mark of Fear');
                await logNightAction(roomCode, `${currentPlayer.name} (Count) placed Mark of Fear on ${player.name}`);
                playerBtn.style.background = '#9C27B0';
                playerBtn.textContent = `✓ ${player.name} has Mark of Fear`;
                setTimeout(() => completeAction(roomCode, userId), 1500);
            };
            playerGrid.appendChild(playerBtn);
        }
    });
}

// RENFIELD - Sees vampires and marks himself
async function renderRenfield(container, roomCode, userId, players, currentPlayer) {
    const vampires = Object.entries(players)
        .filter(([id, p]) => p.role === 'Vampire' || p.role === 'Master' || p.role === 'Count')
        .map(([id, p]) => p.name);
    
    const markedPlayers = await getMarkedPlayers(roomCode, 'Mark of the Vampire');

    await applyMark(roomCode, userId, 'Mark of the Bat');

    container.innerHTML = `
        <div class="role-action-card">
            <h2>🦇 Renfield</h2>
            <p>The vampires are:</p>
            <div class="allies-list">
                ${vampires.length > 0 
                    ? vampires.map(name => `<div class="ally-name">🧛 ${name}</div>`).join('')
                    : '<p style="color: #ff9800;">No vampires in play. You join the village team.</p>'}
            </div>
            ${markedPlayers.length > 0 
                ? `<p style="margin-top: 20px;">Players marked by vampires: ${markedPlayers.join(', ')}</p>`
                : ''}
            <p style="color: #888; margin-top: 20px;">You have given yourself the Mark of the Bat.</p>
        </div>
    `;
    
    await logNightAction(roomCode, `${currentPlayer.name} (Renfield) saw the vampires and marked himself with Mark of the Bat`);
    setTimeout(() => completeAction(roomCode, userId), 3000);
}

// CUPID - Places Mark of Love on 2 players
async function renderCupid(container, roomCode, userId, players, currentPlayer) {
    let firstSelection = null;

    container.innerHTML = `
        <div class="role-action-card">
            <h2>💘 Cupid</h2>
            <p>Select 2 players to give the Mark of Love. If one dies, the other dies too.</p>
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
                    firstSelection = { id, name: player.name };
                    playerBtn.style.background = '#FF9800';
                    playerBtn.textContent = `${player.name} ✓`;
                    await applyMark(roomCode, id, 'Mark of Love');
                } else {
                    await applyMark(roomCode, id, 'Mark of Love');
                    await logNightAction(roomCode, `${currentPlayer.name} (Cupid) placed Mark of Love on ${firstSelection.name} and ${player.name}`);
                    playerBtn.style.background = '#4CAF50';
                    playerBtn.textContent = `✓ ${player.name}`;
                    setTimeout(() => completeAction(roomCode, userId), 1500);
                }
            };
            playerGrid.appendChild(playerBtn);
        }
    });
}

// DISEASED - Marks adjacent player
async function renderDiseased(container, roomCode, userId, players, currentPlayer) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/seating`));
    const seating = snapshot.val();
    
    // Find neighbors based on seating
    const playerIds = Object.keys(seating);
    const myIndex = playerIds.findIndex(id => id === userId);
    const leftNeighbor = playerIds[(myIndex - 1 + playerIds.length) % playerIds.length];
    const rightNeighbor = playerIds[(myIndex + 1) % playerIds.length];

    container.innerHTML = `
        <div class="role-action-card">
            <h2>🤢 Diseased</h2>
            <p>Place the Mark of Disease on one of your neighbors. Anyone who votes for them cannot win.</p>
            <div id="player-selection" class="player-grid"></div>
        </div>
    `;

    const playerGrid = document.getElementById('player-selection');

    [leftNeighbor, rightNeighbor].forEach(neighborId => {
        const neighbor = players[neighborId];
        const playerBtn = document.createElement('button');
        playerBtn.className = 'player-select-btn';
        playerBtn.textContent = neighbor.name;
        playerBtn.onclick = async () => {
            await applyMark(roomCode, neighborId, 'Mark of Disease');
            await logNightAction(roomCode, `${currentPlayer.name} (Diseased) placed Mark of Disease on ${neighbor.name}`);
            playerBtn.style.background = '#8BC34A';
            playerBtn.textContent = `✓ ${neighbor.name} Diseased`;
            setTimeout(() => completeAction(roomCode, userId), 1500);
        };
        playerGrid.appendChild(playerBtn);
    });
}

// INSTIGATOR - Places Mark of Traitor
async function renderInstigator(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>😠 Instigator</h2>
            <p>Place the Mark of the Traitor on any player (including yourself). They win if their team member dies.</p>
            <div id="player-selection" class="player-grid"></div>
        </div>
    `;

    const playerGrid = document.getElementById('player-selection');

    Object.entries(players).forEach(([id, player]) => {
        const playerBtn = document.createElement('button');
        playerBtn.className = 'player-select-btn';
        playerBtn.textContent = player.name;
        playerBtn.onclick = async () => {
            await applyMark(roomCode, id, 'Mark of the Traitor');
            await logNightAction(roomCode, `${currentPlayer.name} (Instigator) placed Mark of the Traitor on ${player.name}`);
            playerBtn.style.background = '#FF5722';
            playerBtn.textContent = `✓ ${player.name} is a Traitor`;
            setTimeout(() => completeAction(roomCode, userId), 1500);
        };
        playerGrid.appendChild(playerBtn);
    });
}

// PRIEST - Places Mark of Clarity
async function renderPriest(container, roomCode, userId, players, currentPlayer) {
    await applyMark(roomCode, userId, 'Mark of Clarity');
    
    const markedPlayers = await getAllMarkedPlayers(roomCode);

    container.innerHTML = `
        <div class="role-action-card">
            <h2>⛪ Priest</h2>
            <p>You have placed Mark of Clarity on yourself.</p>
            <p>You may cleanse one other player's mark:</p>
            <div id="player-selection" class="player-grid"></div>
            <button id="skip-btn" class="action-btn">Skip Cleansing</button>
        </div>
    `;

    const playerGrid = document.getElementById('player-selection');
    document.getElementById('skip-btn').onclick = () => completeAction(roomCode, userId);

    markedPlayers.forEach(({ id, name, mark }) => {
        if (id !== userId) {
            const playerBtn = document.createElement('button');
            playerBtn.className = 'player-select-btn';
            playerBtn.textContent = `${name} (${mark})`;
            playerBtn.onclick = async () => {
                await applyMark(roomCode, id, 'Mark of Clarity');
                await logNightAction(roomCode, `${currentPlayer.name} (Priest) cleansed ${name}`);
                playerBtn.style.background = '#4CAF50';
                playerBtn.textContent = `✓ ${name} Cleansed`;
                setTimeout(() => completeAction(roomCode, userId), 1500);
            };
            playerGrid.appendChild(playerBtn);
        }
    });
}

// ASSASSIN - Places Mark of Assassin
async function renderAssassin(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>🗡️ Assassin</h2>
            <p>Place the Mark of the Assassin on any player (including yourself). You win if they are killed.</p>
            <div id="player-selection" class="player-grid"></div>
        </div>
    `;

    const playerGrid = document.getElementById('player-selection');

    Object.entries(players).forEach(([id, player]) => {
        const playerBtn = document.createElement('button');
        playerBtn.className = 'player-select-btn';
        playerBtn.textContent = player.name;
        playerBtn.onclick = async () => {
            await applyMark(roomCode, id, 'Mark of the Assassin');
            await update(ref(db, `rooms/${roomCode}/assassinTarget`), { playerId: id });
            await logNightAction(roomCode, `${currentPlayer.name} (Assassin) placed Mark of the Assassin on ${player.name}`);
            playerBtn.style.background = '#f44336';
            playerBtn.textContent = `✓ Target: ${player.name}`;
            setTimeout(() => completeAction(roomCode, userId), 1500);
        };
        playerGrid.appendChild(playerBtn);
    });
}

// APPRENTICE ASSASSIN - Finds assassin or marks someone
async function renderApprenticeAssassin(container, roomCode, userId, players, currentPlayer) {
    const assassin = Object.entries(players).find(([id, p]) => p.role === 'Assassin');

    if (assassin) {
        const [assassinId, assassinPlayer] = assassin;
        container.innerHTML = `
            <div class="role-action-card">
                <h2>🔪 Apprentice Assassin</h2>
                <p>The Assassin is: <strong>${assassinPlayer.name}</strong></p>
                <p style="color: #ff5252;">You win if the Assassin is killed!</p>
            </div>
        `;
        await logNightAction(roomCode, `${currentPlayer.name} (Apprentice Assassin) found the Assassin`);
        setTimeout(() => completeAction(roomCode, userId), 3000);
    } else {
        container.innerHTML = `
            <div class="role-action-card">
                <h2>🔪 Apprentice Assassin</h2>
                <p>The Assassin is in the center. Place the Mark of the Assassin on any player.</p>
                <div id="player-selection" class="player-grid"></div>
            </div>
        `;

        const playerGrid = document.getElementById('player-selection');

        Object.entries(players).forEach(([id, player]) => {
            const playerBtn = document.createElement('button');
            playerBtn.className = 'player-select-btn';
            playerBtn.textContent = player.name;
            playerBtn.onclick = async () => {
                await applyMark(roomCode, id, 'Mark of the Assassin');
                await update(ref(db, `rooms/${roomCode}/assassinTarget`), { playerId: id });
                await logNightAction(roomCode, `${currentPlayer.name} (Apprentice Assassin) placed Mark of the Assassin on ${player.name}`);
                playerBtn.style.background = '#f44336';
                playerBtn.textContent = `✓ Target: ${player.name}`;
                setTimeout(() => completeAction(roomCode, userId), 1500);
            };
            playerGrid.appendChild(playerBtn);
        });
    }
}

// MARKSMAN - Views one card and one mark
async function renderMarksman(container, roomCode, userId, players, currentPlayer) {
    let viewedCard = false;

    container.innerHTML = `
        <div class="role-action-card">
            <h2>🎯 Marksman</h2>
            <p>View one player's card and one player's mark.</p>
            <p><strong>Step 1:</strong> Select a player to view their card:</p>
            <div id="player-selection-1" class="player-grid"></div>
            <div id="step-2" style="display:none;">
                <p><strong>Step 2:</strong> Select a marked player to view their mark:</p>
                <div id="player-selection-2" class="player-grid"></div>
            </div>
        </div>
    `;

    const playerGrid1 = document.getElementById('player-selection-1');
    const step2 = document.getElementById('step-2');

    Object.entries(players).forEach(([id, player]) => {
        if (id !== userId) {
            const playerBtn = document.createElement('button');
            playerBtn.className = 'player-select-btn';
            playerBtn.textContent = player.name;
            playerBtn.onclick = async () => {
                playerBtn.textContent = `${player.name} - ${player.role}`;
                playerBtn.style.background = '#2196F3';
                playerBtn.disabled = true;
                viewedCard = true;

                step2.style.display = 'block';
                await showMarkedPlayers();
            };
            playerGrid1.appendChild(playerBtn);
        }
    });

    async function showMarkedPlayers() {
        const markedPlayers = await getAllMarkedPlayers(roomCode);
        const playerGrid2 = document.getElementById('player-selection-2');

        markedPlayers.forEach(({ id, name, mark }) => {
            if (id !== userId && mark !== 'Mark of Clarity') {
                const playerBtn = document.createElement('button');
                playerBtn.className = 'player-select-btn';
                playerBtn.textContent = name;
                playerBtn.onclick = async () => {
                    playerBtn.textContent = `${name} - ${mark}`;
                    playerBtn.style.background = '#FF9800';
                    await logNightAction(roomCode, `${currentPlayer.name} (Marksman) viewed a card and a mark`);
                    setTimeout(() => completeAction(roomCode, userId), 2000);
                };
                playerGrid2.appendChild(playerBtn);
            }
        });
    }
}

// PICKPOCKET - Swaps marks with a player
async function renderPickpocket(container, roomCode, userId, players, currentPlayer) {
    const markedPlayers = await getAllMarkedPlayers(roomCode);

    container.innerHTML = `
        <div class="role-action-card">
            <h2>👝 Pickpocket</h2>
            <p>Steal a mark from a player and swap it with yours, then view your new mark.</p>
            <div id="player-selection" class="player-grid"></div>
        </div>
    `;

    const playerGrid = document.getElementById('player-selection');

    markedPlayers.forEach(({ id, name, mark }) => {
        if (id !== userId) {
            const playerBtn = document.createElement('button');
            playerBtn.className = 'player-select-btn';
            playerBtn.textContent = name;
            playerBtn.onclick = async () => {
                const myMark = await getMark(roomCode, userId);
                await applyMark(roomCode, id, myMark);
                await applyMark(roomCode, userId, mark);
                
                playerBtn.textContent = `Swapped marks - You now have: ${mark}`;
                playerBtn.style.background = '#9C27B0';
                await logNightAction(roomCode, `${currentPlayer.name} (Pickpocket) swapped marks with ${name}`);
                setTimeout(() => completeAction(roomCode, userId), 2500);
            };
            playerGrid.appendChild(playerBtn);
        }
    });
}

// GREMLIN - Swaps cards OR marks between two players
async function renderGremlin(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>👹 Gremlin</h2>
            <p>Exchange either cards OR marks (not both) between any two players, including yourself.</p>
            <button id="swap-cards" class="action-btn">Swap Cards</button>
            <button id="swap-marks" class="action-btn">Swap Marks</button>
            <div id="selection-area" style="display:none;">
                <p id="instruction-text"></p>
                <div id="player-selection" class="player-grid"></div>
            </div>
        </div>
    `;

    document.getElementById('swap-cards').onclick = () => showSwapSelection('cards');
    document.getElementById('swap-marks').onclick = () => showSwapSelection('marks');

    function showSwapSelection(type) {
        const selectionArea = document.getElementById('selection-area');
        const instructionText = document.getElementById('instruction-text');
        const playerGrid = document.getElementById('player-selection');
        
        selectionArea.style.display = 'block';
        instructionText.textContent = `Select 2 players to swap their ${type}:`;
        playerGrid.innerHTML = '';
        
        let firstSelection = null;

        Object.entries(players).forEach(([id, player]) => {
            const playerBtn = document.createElement('button');
            playerBtn.className = 'player-select-btn';
            playerBtn.textContent = player.name;
            playerBtn.onclick = async () => {
                if (!firstSelection) {
                    firstSelection = { id, name: player.name };
                    playerBtn.style.background = '#FF9800';
                    playerBtn.textContent = `${player.name} ✓`;
                } else {
                    if (type === 'cards') {
                        const role1 = players[firstSelection.id].role;
                        const role2 = players[id].role;
                        await update(ref(db, `rooms/${roomCode}/players/${firstSelection.id}`), { role: role2 });
                        await update(ref(db, `rooms/${roomCode}/players/${id}`), { role: role1 });
                        await logNightAction(roomCode, `${currentPlayer.name} (Gremlin) swapped cards between ${firstSelection.name} and ${player.name}`);
                    } else {
                        const mark1 = await getMark(roomCode, firstSelection.id);
                        const mark2 = await getMark(roomCode, id);
                        await applyMark(roomCode, firstSelection.id, mark2);
                        await applyMark(roomCode, id, mark1);
                        await logNightAction(roomCode, `${currentPlayer.name} (Gremlin) swapped marks between ${firstSelection.name} and ${player.name}`);
                    }
                    playerBtn.style.background = '#4CAF50';
                    setTimeout(() => completeAction(roomCode, userId), 1500);
                }
            };
            playerGrid.appendChild(playerBtn);
        });
    }
}

// Helper functions
async function logNightAction(roomCode, action) {
    const logsRef = ref(db, `rooms/${roomCode}/nightLogs`);
    const snapshot = await get(logsRef);
    const logs = snapshot.val() || [];
    logs.push(action);
    await update(ref(db, `rooms/${roomCode}`), { nightLogs: logs });
}

async function getAllMarkedPlayers(roomCode) {
    const snapshot = await get(ref(db, `rooms/${roomCode}`));
    const roomData = snapshot.val();
    const marks = roomData.marks || {};
    const players = roomData.players || {};
    
    return Object.entries(marks)
        .filter(([id, markData]) => markData.mark)
        .map(([id, markData]) => ({
            id,
            name: players[id]?.name,
            mark: markData.mark
        }));
}

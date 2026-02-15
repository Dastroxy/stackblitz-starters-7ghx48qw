import { db } from '../firebase-config.js';
import { ref, update, get } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js';
import { completeAction } from '../night.js';
export async function renderBonusRole(role, roomCode, userId, players, currentPlayer) {
    const container = document.getElementById('night-action-container');
    
    switch(role) {
        case 'Aura Seer':
            await renderAuraSeer(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Prince':
            await renderPrince(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Cursed':
            await renderCursed(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Apprentice Tanner':
            await renderApprenticeTanner(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Beholder':
            await renderBeholder(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Squire':
            await renderSquire(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Thing':
            await renderThing(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Nostradamus':
            await renderNostradamus(container, roomCode, userId, players, currentPlayer);
            break;
    }
}

// AURA SEER - Sees who moved or viewed cards
async function renderAuraSeer(container, roomCode, userId, players, currentPlayer) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/nightLogs`));
    const logs = snapshot.val() || [];
    
    // Parse logs to find who moved or viewed cards
    const activePlayersSet = new Set();
    logs.forEach(log => {
        if (log.includes('viewed') || log.includes('swapped') || log.includes('moved') || log.includes('stole')) {
            const match = log.match(/^([^(]+)\s\(/);
            if (match) {
                activePlayersSet.add(match[1].trim());
            }
        }
    });

    const activePlayers = Array.from(activePlayersSet);

    container.innerHTML = `
        <div class="role-action-card">
            <h2>✨ Aura Seer</h2>
            <p>Players who moved or viewed cards tonight:</p>
            <div class="allies-list">
                ${activePlayers.length > 0 
                    ? activePlayers.map(name => `<div class="ally-name">👁️ ${name}</div>`).join('')
                    : '<p style="color: #888;">No one has moved or viewed cards yet.</p>'}
            </div>
        </div>
    `;

    await logNightAction(roomCode, `${currentPlayer.name} (Aura Seer) saw who moved or viewed cards`);
    setTimeout(() => completeAction(roomCode, userId), 3000);
}

// PRINCE - Votes against don't count
async function renderPrince(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>👑 Prince</h2>
            <p>You are the Prince. You have no night action.</p>
            <p style="color: #4CAF50; margin-top: 20px;">During voting, any votes against you do not count! If you get the most votes, the player with the second most votes dies instead.</p>
        </div>
    `;

    await logNightAction(roomCode, `${currentPlayer.name} (Prince) has no night action`);
    setTimeout(() => completeAction(roomCode, userId), 2000);
}

// CURSED - Converts to evil if voted by werewolf/vampire
async function renderCursed(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>😱 Cursed</h2>
            <p>You are on the village team. You have no night action.</p>
            <p style="color: #FF9800; margin-top: 20px;">If at least one Werewolf or Vampire votes for you, you convert to their team!</p>
        </div>
    `;

    await logNightAction(roomCode, `${currentPlayer.name} (Cursed) has no night action`);
    setTimeout(() => completeAction(roomCode, userId), 2000);
}

// APPRENTICE TANNER - Knows who Tanner is, wins if Tanner dies
async function renderApprenticeTanner(container, roomCode, userId, players, currentPlayer) {
    const tanner = Object.entries(players).find(([id, p]) => p.role === 'Tanner');

    if (tanner) {
        const [tannerId, tannerPlayer] = tanner;
        container.innerHTML = `
            <div class="role-action-card">
                <h2>🎭 Apprentice Tanner</h2>
                <p>The Tanner is:</p>
                <div class="allies-list">
                    <div class="ally-name" style="background: #795548;">🎭 ${tannerPlayer.name}</div>
                </div>
                <p style="color: #FF9800; margin-top: 20px;">You win if the Tanner dies!</p>
            </div>
        `;
        await logNightAction(roomCode, `${currentPlayer.name} (Apprentice Tanner) saw the Tanner`);
    } else {
        container.innerHTML = `
            <div class="role-action-card">
                <h2>🎭 Apprentice Tanner</h2>
                <p style="color: #ff5252;">The Tanner is in the center.</p>
                <p style="color: #FF9800; margin-top: 20px;">You only win if YOU die!</p>
            </div>
        `;
        await logNightAction(roomCode, `${currentPlayer.name} (Apprentice Tanner) - Tanner is in center`);
    }

    setTimeout(() => completeAction(roomCode, userId), 3000);
}

// BEHOLDER - Knows who Seer/Apprentice Seer are
async function renderBeholder(container, roomCode, userId, players, currentPlayer) {
    const seers = Object.entries(players)
        .filter(([id, p]) => p.role === 'Seer' || p.role === 'Apprentice Seer')
        .map(([id, p]) => ({ id, name: p.name, role: p.role }));

    container.innerHTML = `
        <div class="role-action-card">
            <h2>👀 Beholder</h2>
            ${seers.length > 0 
                ? `<p>The Seers are:</p>
                   <div class="allies-list">
                       ${seers.map(s => `<div class="ally-name">🔮 ${s.name} (${s.role})</div>`).join('')}
                   </div>
                   <p style="color: #888; margin-top: 20px;">You can check if their roles were changed.</p>`
                : '<p style="color: #ff9800;">No Seers in play.</p>'}
        </div>
    `;

    await logNightAction(roomCode, `${currentPlayer.name} (Beholder) saw the Seers`);
    setTimeout(() => completeAction(roomCode, userId), 3000);
}

// SQUIRE - Sees werewolves/vampires and checks their cards
async function renderSquire(container, roomCode, userId, players, currentPlayer) {
    const evils = Object.entries(players)
        .filter(([id, p]) => p.role.includes('Werewolf') || p.role.includes('Wolf') || p.role === 'Vampire' || p.role === 'Master')
        .map(([id, p]) => ({ id, name: p.name, role: p.role }));

    container.innerHTML = `
        <div class="role-action-card">
            <h2>🗡️ Squire</h2>
            ${evils.length > 0 
                ? `<p>The Werewolves/Vampires are:</p>
                   <div class="allies-list">
                       ${evils.map(e => `<div class="ally-name">${e.role.includes('Werewolf') || e.role.includes('Wolf') ? '🐺' : '🧛'} ${e.name} (${e.role})</div>`).join('')}
                   </div>
                   <p style="color: #4CAF50; margin-top: 20px;">You win with the evil team! If you die, they still win.</p>`
                : '<p style="color: #ff9800;">No Werewolves or Vampires. You must get another villager killed while you survive.</p>'}
        </div>
    `;

    await logNightAction(roomCode, `${currentPlayer.name} (Squire) saw the evil team`);
    setTimeout(() => completeAction(roomCode, userId), 3000);
}

// THING - Taps adjacent player
async function renderThing(container, roomCode, userId, players, currentPlayer) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/seating`));
    const seating = snapshot.val();
    
    const playerIds = Object.keys(seating);
    const myIndex = playerIds.findIndex(id => id === userId);
    const leftNeighbor = playerIds[(myIndex - 1 + playerIds.length) % playerIds.length];
    const rightNeighbor = playerIds[(myIndex + 1) % playerIds.length];

    container.innerHTML = `
        <div class="role-action-card">
            <h2>👻 Thing</h2>
            <p>Tap one player next to you. They will see a flashing notification.</p>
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
            // Send tap notification to neighbor
            await update(ref(db, `rooms/${roomCode}/players/${neighborId}/thingTapped`), {
                tapped: true
            });

            await logNightAction(roomCode, `${currentPlayer.name} (Thing) tapped ${neighbor.name}`);
            playerBtn.style.background = '#4CAF50';
            playerBtn.textContent = `✓ Tapped ${neighbor.name}`;
            setTimeout(() => completeAction(roomCode, userId), 1500);
        };
        playerGrid.appendChild(playerBtn);
    });
}

// NOSTRADAMUS - Views 2-3 cards, becomes last viewed team
async function renderNostradamus(container, roomCode, userId, players, currentPlayer) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/players`));
    const allPlayers = snapshot.val();
    const playerCount = Object.keys(allPlayers).length;
    const maxViews = playerCount < 6 ? 2 : 3;

    let viewedCount = 0;
    let lastViewedRole = null;

    container.innerHTML = `
        <div class="role-action-card">
            <h2>🔮 Nostradamus</h2>
            <p>View up to ${maxViews} player cards. You become the team of the LAST card you view.</p>
            <p style="color: #FF9800;">Cards viewed: <span id="view-count">0</span>/${maxViews}</p>
            <div id="player-selection" class="player-grid"></div>
            <button id="finish-btn" class="action-btn" style="display:none;">Finish Viewing</button>
        </div>
    `;

    const playerGrid = document.getElementById('player-selection');
    const viewCountSpan = document.getElementById('view-count');
    const finishBtn = document.getElementById('finish-btn');

    finishBtn.onclick = async () => {
        if (lastViewedRole) {
            await update(ref(db, `rooms/${roomCode}/nostradamusTeam`), {
                role: lastViewedRole,
                announced: true
            });
            await logNightAction(roomCode, `Nostradamus joined the ${lastViewedRole} team (announced publicly)`);
        }
        completeAction(roomCode, userId);
    };

    Object.entries(players).forEach(([id, player]) => {
        if (id !== userId) {
            const playerBtn = document.createElement('button');
            playerBtn.className = 'player-select-btn';
            playerBtn.textContent = player.name;
            playerBtn.onclick = async () => {
                lastViewedRole = player.role;
                viewedCount++;
                viewCountSpan.textContent = viewedCount;

                playerBtn.textContent = `${player.name} - ${player.role}`;
                playerBtn.style.background = '#2196F3';
                playerBtn.disabled = true;

                if (viewedCount >= maxViews) {
                    await update(ref(db, `rooms/${roomCode}/nostradamusTeam`), {
                        role: lastViewedRole,
                        announced: true
                    });
                    await logNightAction(roomCode, `${currentPlayer.name} (Nostradamus) joined the ${lastViewedRole} team (announced publicly)`);
                    setTimeout(() => completeAction(roomCode, userId), 2000);
                } else if (viewedCount > 0) {
                    finishBtn.style.display = 'block';
                }
            };
            playerGrid.appendChild(playerBtn);
        }
    });
}

// Helper function
async function logNightAction(roomCode, action) {
    const logsRef = ref(db, `rooms/${roomCode}/nightLogs`);
    const snapshot = await get(logsRef);
    const logs = snapshot.val() || [];
    logs.push(action);
    await update(ref(db, `rooms/${roomCode}`), { nightLogs: logs });
}

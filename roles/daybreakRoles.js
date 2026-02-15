import { db } from '../firebase-config.js';
import { ref, update, get } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js';
import { completeAction } from '../night.js';
import { applyShield, getShieldedPlayers } from '../systems/shieldsSystem.js';
export async function renderDaybreakRole(role, roomCode, userId, players, currentPlayer) {
    const container = document.getElementById('night-action-container');
    
    switch(role) {
        case 'Sentinel':
            await renderSentinel(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Apprentice Seer':
            await renderApprenticeSeer(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Paranormal Investigator':
            await renderParanormalInvestigator(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Witch':
            await renderWitch(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Village Idiot':
            await renderVillageIdiot(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Revealer':
            await renderRevealer(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Curator':
            await renderCurator(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Alpha Wolf':
            await renderAlphaWolf(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Mystic Wolf':
            await renderMysticWolf(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Dream Wolf':
            await renderDreamWolf(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Bodyguard':
            await renderBodyguard(container, roomCode, userId, players, currentPlayer);
            break;
    }
}

// SENTINEL - Places shield on a player
async function renderSentinel(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>🛡️ Sentinel</h2>
            <p>Place a Shield Token on any player's card except your own. This prevents that card from being moved or viewed.</p>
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
                await applyShield(roomCode, id);
                await logNightAction(roomCode, `${currentPlayer.name} (Sentinel) placed a shield on ${player.name}`);
                playerBtn.style.background = '#4CAF50';
                playerBtn.textContent = `✓ ${player.name} (Shielded)`;
                setTimeout(() => completeAction(roomCode, userId), 1500);
            };
            playerGrid.appendChild(playerBtn);
        }
    });
}

// APPRENTICE SEER - Views 1 center card
async function renderApprenticeSeer(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>🔮 Apprentice Seer</h2>
            <p>You may look at one card in the center.</p>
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
            const viewedRole = centerCards[i];
            
            cardBtn.textContent = `${viewedRole}`;
            cardBtn.style.background = '#2196F3';
            await logNightAction(roomCode, `${currentPlayer.name} (Apprentice Seer) viewed center card ${i + 1}`);
            
            setTimeout(() => completeAction(roomCode, userId), 2000);
        };
        centerGrid.appendChild(cardBtn);
    }
}

// PARANORMAL INVESTIGATOR - Views up to 2 players, becomes evil if sees werewolf/tanner
async function renderParanormalInvestigator(container, roomCode, userId, players, currentPlayer) {
    let viewCount = 0;
    let becameEvil = false;

    container.innerHTML = `
        <div class="role-action-card">
            <h2>🔍 Paranormal Investigator</h2>
            <p>Look at up to 2 player cards. If you see a Werewolf or Tanner, you become that role and must stop.</p>
            <div id="player-selection" class="player-grid"></div>
            <button id="skip-btn" class="action-btn" style="display:none;">Done Investigating</button>
        </div>
    `;

    const playerGrid = document.getElementById('player-selection');
    const skipBtn = document.getElementById('skip-btn');

    function updateButtons() {
        if (viewCount > 0 && !becameEvil) {
            skipBtn.style.display = 'block';
        }
    }

    skipBtn.onclick = () => completeAction(roomCode, userId);

    Object.entries(players).forEach(([id, player]) => {
        if (id !== userId) {
            const playerBtn = document.createElement('button');
            playerBtn.className = 'player-select-btn';
            playerBtn.textContent = player.name;
            playerBtn.onclick = async () => {
                const viewedRole = player.role;
                playerBtn.textContent = `${player.name} - ${viewedRole}`;
                playerBtn.disabled = true;
                viewCount++;

                // Check if became werewolf or tanner
                if (viewedRole.includes('Werewolf') || viewedRole.includes('Wolf') || viewedRole === 'Tanner') {
                    becameEvil = true;
                    await update(ref(db, `rooms/${roomCode}/players/${userId}`), { role: viewedRole });
                    await logNightAction(roomCode, `${currentPlayer.name} (Paranormal Investigator) viewed ${player.name} and became ${viewedRole}!`);
                    
                    container.innerHTML += `<p style="color:#ff5252;">You have become ${viewedRole}! You must stop investigating.</p>`;
                    setTimeout(() => completeAction(roomCode, userId), 2500);
                    return;
                }

                await logNightAction(roomCode, `${currentPlayer.name} (Paranormal Investigator) viewed ${player.name}'s card`);

                if (viewCount >= 2) {
                    setTimeout(() => completeAction(roomCode, userId), 1500);
                } else {
                    updateButtons();
                }
            };
            playerGrid.appendChild(playerBtn);
        }
    });
}

// WITCH - Views center, MUST swap with any player
async function renderWitch(container, roomCode, userId, players, currentPlayer) {
    let viewedCard = null;
    let viewedIndex = null;

    container.innerHTML = `
        <div class="role-action-card">
            <h2>🧙‍♀️ Witch</h2>
            <p>Look at one center card, then you MUST swap it with any player's card (including your own).</p>
            <div id="center-cards" class="center-cards-grid"></div>
            <div id="player-selection" class="player-grid" style="display:none;"></div>
        </div>
    `;

    const centerGrid = document.getElementById('center-cards');
    const playerGrid = document.getElementById('player-selection');

    // Step 1: View center card
    for (let i = 0; i < 3; i++) {
        const cardBtn = document.createElement('button');
        cardBtn.className = 'center-card-btn';
        cardBtn.textContent = `Center Card ${i + 1}`;
        cardBtn.onclick = async () => {
            const snapshot = await get(ref(db, `rooms/${roomCode}/centerCards`));
            const centerCards = snapshot.val();
            viewedCard = centerCards[i];
            viewedIndex = i;

            cardBtn.textContent = `${viewedCard}`;
            cardBtn.style.background = '#2196F3';
            
            // Show player selection
            centerGrid.style.display = 'none';
            playerGrid.style.display = 'grid';
            container.querySelector('p').textContent = `You viewed ${viewedCard}. Now select a player to swap it with:`;

            // Step 2: Select player to swap
            Object.entries(players).forEach(([id, player]) => {
                const playerBtn = document.createElement('button');
                playerBtn.className = 'player-select-btn';
                playerBtn.textContent = player.name;
                playerBtn.onclick = async () => {
                    // Perform swap
                    const snapshot = await get(ref(db, `rooms/${roomCode}`));
                    const roomData = snapshot.val();
                    const centerCards = roomData.centerCards;
                    const targetRole = roomData.players[id].role;

                    centerCards[viewedIndex] = targetRole;
                    await update(ref(db, `rooms/${roomCode}`), { centerCards });
                    await update(ref(db, `rooms/${roomCode}/players/${id}`), { role: viewedCard });

                    await logNightAction(roomCode, `${currentPlayer.name} (Witch) swapped center card ${viewedIndex + 1} with ${player.name}`);

                    playerBtn.style.background = '#4CAF50';
                    playerBtn.textContent = `✓ Swapped with ${player.name}`;
                    setTimeout(() => completeAction(roomCode, userId), 1500);
                };
                playerGrid.appendChild(playerBtn);
            });
        };
        centerGrid.appendChild(cardBtn);
    }
}

// VILLAGE IDIOT - Moves all cards left or right
async function renderVillageIdiot(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>🤪 Village Idiot</h2>
            <p>Move everyone's card (except your own and shielded cards) to the left or right.</p>
            <div class="direction-buttons">
                <button id="move-left" class="action-btn">← Move All Left</button>
                <button id="move-right" class="action-btn">→ Move All Right</button>
            </div>
        </div>
    `;

    document.getElementById('move-left').onclick = () => moveCards('left');
    document.getElementById('move-right').onclick = () => moveCards('right');

    async function moveCards(direction) {
        const snapshot = await get(ref(db, `rooms/${roomCode}`));
        const roomData = snapshot.val();
        const playerIds = Object.keys(roomData.players);
        const shieldedPlayers = await getShieldedPlayers(roomCode);

        // Get current roles
        const roles = {};
        playerIds.forEach(id => {
            roles[id] = roomData.players[id].role;
        });

        // Rotate roles
        const rotatedRoles = {};
        playerIds.forEach((id, index) => {
            if (id === userId || shieldedPlayers.includes(id)) {
                rotatedRoles[id] = roles[id]; // Don't move
            } else {
                let targetIndex = direction === 'left' 
                    ? (index - 1 + playerIds.length) % playerIds.length
                    : (index + 1) % playerIds.length;
                
                let targetId = playerIds[targetIndex];
                while (targetId === userId || shieldedPlayers.includes(targetId)) {
                    targetIndex = direction === 'left'
                        ? (targetIndex - 1 + playerIds.length) % playerIds.length
                        : (targetIndex + 1) % playerIds.length;
                    targetId = playerIds[targetIndex];
                }
                
                rotatedRoles[id] = roles[targetId];
            }
        });

        // Update all roles
        for (const [id, role] of Object.entries(rotatedRoles)) {
            await update(ref(db, `rooms/${roomCode}/players/${id}`), { role });
        }

        await logNightAction(roomCode, `${currentPlayer.name} (Village Idiot) moved all cards ${direction}`);
        setTimeout(() => completeAction(roomCode, userId), 1500);
    }
}

// REVEALER - Flips card face-up if werewolf/tanner
async function renderRevealer(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>👁️ Revealer</h2>
            <p>Choose one player's card to flip face-up. If it's a Werewolf or Tanner, everyone will see it.</p>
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
                const revealedRole = player.role;
                const isEvil = revealedRole.includes('Werewolf') || revealedRole.includes('Wolf') || revealedRole === 'Tanner';

                if (isEvil) {
                    await update(ref(db, `rooms/${roomCode}/revealedCards/${id}`), {
                        role: revealedRole
                    });
                    await logNightAction(roomCode, `${currentPlayer.name} (Revealer) revealed ${player.name} as ${revealedRole}!`);
                    playerBtn.style.background = '#ff5252';
                    playerBtn.textContent = `${player.name} - ${revealedRole} (REVEALED!)`;
                } else {
                    await logNightAction(roomCode, `${currentPlayer.name} (Revealer) checked ${player.name} (not evil)`);
                    playerBtn.style.background = '#4CAF50';
                    playerBtn.textContent = `${player.name} - Not Evil`;
                }

                setTimeout(() => completeAction(roomCode, userId), 2000);
            };
            playerGrid.appendChild(playerBtn);
        }
    });
}

// CURATOR - Places artifact tokens on players
async function renderCurator(container, roomCode, userId, players, currentPlayer) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/selectedArtifacts`));
    const selectedArtifacts = snapshot.val() || [
        'Claw of the Werewolf',
        'Cudgel of the Tanner',
        'Brand of the Villager',
        'Mask of Muting',
        'Void of Nothingness'
    ];

    container.innerHTML = `
        <div class="role-action-card">
            <h2>🏺 Curator</h2>
            <p>Place an Artifact Token on any player's card (including yourself). The artifact is face-down.</p>
            <div id="artifact-selection" class="artifact-grid"></div>
        </div>
    `;

    const artifactGrid = document.getElementById('artifact-selection');
    const shuffled = [...selectedArtifacts].sort(() => Math.random() - 0.5);
    
    shuffled.forEach((artifact) => {
        const artifactBtn = document.createElement('button');
        artifactBtn.className = 'artifact-card-btn';
        artifactBtn.textContent = '🎴 Artifact';
        artifactBtn.onclick = async () => {
            artifactBtn.textContent = artifact;
            artifactBtn.style.background = '#FF9800';
            
            container.innerHTML += `
                <p style="margin-top: 20px;">You selected: <strong>${artifact}</strong></p>
                <p>Now select a player to give this artifact to:</p>
                <div id="player-selection" class="player-grid"></div>
            `;

            const playerGrid = document.getElementById('player-selection');

            Object.entries(players).forEach(([id, player]) => {
                const playerBtn = document.createElement('button');
                playerBtn.className = 'player-select-btn';
                playerBtn.textContent = player.name;
                playerBtn.onclick = async () => {
                    await update(ref(db, `rooms/${roomCode}/artifacts/${id}`), {
                        artifact: artifact,
                        revealed: false
                    });

                    await logNightAction(roomCode, `${currentPlayer.name} (Curator) placed an artifact on ${player.name}`);
                    playerBtn.style.background = '#4CAF50';
                    playerBtn.textContent = `✓ Artifact given to ${player.name}`;
                    setTimeout(() => completeAction(roomCode, userId), 1500);
                };
                playerGrid.appendChild(playerBtn);
            });
        };
        artifactGrid.appendChild(artifactBtn);
    });
}

// ALPHA WOLF - Swaps player with center werewolf card
async function renderAlphaWolf(container, roomCode, userId, players, currentPlayer) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/alphaWolfCard`));
    const alphaWolfCard = snapshot.val() || 'Werewolf';

    container.innerHTML = `
        <div class="role-action-card">
            <h2>🐺 Alpha Wolf</h2>
            <p>Exchange the center Werewolf card with another player's card.</p>
            <p style="color: #ff5252;">Center Werewolf Card: <strong>${alphaWolfCard}</strong></p>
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
                const targetRole = player.role;

                await update(ref(db, `rooms/${roomCode}/players/${id}`), { role: alphaWolfCard });
                await update(ref(db, `rooms/${roomCode}`), { alphaWolfCard: targetRole });

                await logNightAction(roomCode, `${currentPlayer.name} (Alpha Wolf) swapped center Werewolf with ${player.name}`);
                playerBtn.style.background = '#4CAF50';
                playerBtn.textContent = `✓ Swapped with ${player.name}`;
                setTimeout(() => completeAction(roomCode, userId), 1500);
            };
            playerGrid.appendChild(playerBtn);
        }
    });
}

// MYSTIC WOLF - Views another player's card
async function renderMysticWolf(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>🌙 Mystic Wolf</h2>
            <p>Look at another player's card.</p>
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
                playerBtn.textContent = `${player.name} - ${viewedRole}`;
                playerBtn.style.background = '#2196F3';

                await logNightAction(roomCode, `${currentPlayer.name} (Mystic Wolf) viewed ${player.name}'s card`);
                setTimeout(() => completeAction(roomCode, userId), 2000);
            };
            playerGrid.appendChild(playerBtn);
        }
    });
}

// DREAM WOLF - No action
async function renderDreamWolf(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>😴 Dream Wolf</h2>
            <p>You are a Dream Wolf. You don't wake up during the night, but other Werewolves know you are their ally.</p>
            <p style="color: #888;">You have no night action.</p>
        </div>
    `;
    setTimeout(() => completeAction(roomCode, userId), 2000);
}

// BODYGUARD - No night action
async function renderBodyguard(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>🛡️ Bodyguard</h2>
            <p>You are the Bodyguard. You have no night action.</p>
            <p style="color: #4CAF50;">During voting, whoever you vote for cannot die!</p>
        </div>
    `;
    setTimeout(() => completeAction(roomCode, userId), 2000);
}

// Helper function
async function logNightAction(roomCode, action) {
    const logsRef = ref(db, `rooms/${roomCode}/nightLogs`);
    const snapshot = await get(logsRef);
    const logs = snapshot.val() || [];
    logs.push(action);
    await update(ref(db, `rooms/${roomCode}`), { nightLogs: logs });
}

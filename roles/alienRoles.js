import { db } from '../firebase-config.js';
import { ref, update, get } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js';
import { completeAction } from '../night.js';
export async function renderAlienRole(role, roomCode, userId, players, currentPlayer) {
    const container = document.getElementById('night-action-container');
    
    switch(role) {
        case 'Psychic':
            await renderPsychic(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Exposer':
            await renderExposer(container, roomCode, userId, players, currentPlayer);
            break;
        case 'Mortician':
            await renderMortician(container, roomCode, userId, players, currentPlayer);
            break;
    }
}

// PSYCHIC - Knows 1 neighbor's role but not which neighbor
async function renderPsychic(container, roomCode, userId, players, currentPlayer) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/seating`));
    const seating = snapshot.val();
    
    // Find neighbors based on seating
    const playerIds = Object.keys(seating);
    const myIndex = playerIds.findIndex(id => id === userId);
    const leftNeighbor = playerIds[(myIndex - 1 + playerIds.length) % playerIds.length];
    const rightNeighbor = playerIds[(myIndex + 1) % playerIds.length];

    // Randomly select one neighbor's role
    const randomNeighbor = Math.random() < 0.5 ? leftNeighbor : rightNeighbor;
    const neighborRole = players[randomNeighbor].role;

    container.innerHTML = `
        <div class="role-action-card">
            <h2>🔮 Psychic</h2>
            <p>One of your neighbors has the role:</p>
            <div style="margin-top: 20px; padding: 20px; background: rgba(33, 150, 243, 0.2); border-radius: 8px;">
                <p style="font-size: 28px; color: #2196F3; font-weight: bold;">${neighborRole}</p>
            </div>
            <p style="color: #888; margin-top: 20px;">You don't know which neighbor it is (left or right).</p>
        </div>
    `;

    await logNightAction(roomCode, `${currentPlayer.name} (Psychic) saw one neighbor's role`);
    setTimeout(() => completeAction(roomCode, userId), 3000);
}

// EXPOSER - Reveals one center card publicly
async function renderExposer(container, roomCode, userId, players, currentPlayer) {
    container.innerHTML = `
        <div class="role-action-card">
            <h2>👁️ Exposer</h2>
            <p>Reveal one center card publicly. Everyone will see it when they wake up.</p>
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
            const exposedRole = centerCards[i];
            
            // Mark this card as publicly revealed
            await update(ref(db, `rooms/${roomCode}/exposedCenterCard`), {
                index: i,
                role: exposedRole
            });
            
            cardBtn.textContent = `${exposedRole} (EXPOSED!)`;
            cardBtn.style.background = '#ff5252';
            await logNightAction(roomCode, `${currentPlayer.name} (Exposer) exposed center card ${i + 1}: ${exposedRole}`);
            
            setTimeout(() => completeAction(roomCode, userId), 2000);
        };
        centerGrid.appendChild(cardBtn);
    }
}

// MORTICIAN - Looks at neighbor or own card, wins if neighbor dies and survives
async function renderMortician(container, roomCode, userId, players, currentPlayer) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/seating`));
    const seating = snapshot.val();
    
    // Find neighbors based on seating
    const playerIds = Object.keys(seating);
    const myIndex = playerIds.findIndex(id => id === userId);
    const leftNeighbor = playerIds[(myIndex - 1 + playerIds.length) % playerIds.length];
    const rightNeighbor = playerIds[(myIndex + 1) % playerIds.length];

    container.innerHTML = `
        <div class="role-action-card">
            <h2>⚰️ Mortician</h2>
            <p>Look at a neighbor's card OR your own card (not both).</p>
            <p style="color: #FF9800;">You win if either of your neighbors are killed and you survive!</p>
            <div id="player-selection" class="player-grid"></div>
        </div>
    `;

    const playerGrid = document.getElementById('player-selection');

    // Add own card option
    const ownBtn = document.createElement('button');
    ownBtn.className = 'player-select-btn';
    ownBtn.textContent = `${currentPlayer.name} (You)`;
    ownBtn.onclick = async () => {
        ownBtn.textContent = `Your card: ${currentPlayer.role}`;
        ownBtn.style.background = '#2196F3';
        await logNightAction(roomCode, `${currentPlayer.name} (Mortician) viewed their own card`);
        setTimeout(() => completeAction(roomCode, userId), 2000);
    };
    playerGrid.appendChild(ownBtn);

    // Add left neighbor
    const leftPlayer = players[leftNeighbor];
    const leftBtn = document.createElement('button');
    leftBtn.className = 'player-select-btn';
    leftBtn.textContent = `${leftPlayer.name} (Left)`;
    leftBtn.onclick = async () => {
        leftBtn.textContent = `${leftPlayer.name} - ${leftPlayer.role}`;
        leftBtn.style.background = '#2196F3';
        await logNightAction(roomCode, `${currentPlayer.name} (Mortician) viewed left neighbor's card`);
        setTimeout(() => completeAction(roomCode, userId), 2000);
    };
    playerGrid.appendChild(leftBtn);

    // Add right neighbor
    const rightPlayer = players[rightNeighbor];
    const rightBtn = document.createElement('button');
    rightBtn.className = 'player-select-btn';
    rightBtn.textContent = `${rightPlayer.name} (Right)`;
    rightBtn.onclick = async () => {
        rightBtn.textContent = `${rightPlayer.name} - ${rightPlayer.role}`;
        rightBtn.style.background = '#2196F3';
        await logNightAction(roomCode, `${currentPlayer.name} (Mortician) viewed right neighbor's card`);
        setTimeout(() => completeAction(roomCode, userId), 2000);
    };
    playerGrid.appendChild(rightBtn);
}

// Helper function
async function logNightAction(roomCode, action) {
    const logsRef = ref(db, `rooms/${roomCode}/nightLogs`);
    const snapshot = await get(logsRef);
    const logs = snapshot.val() || [];
    logs.push(action);
    await update(ref(db, `rooms/${roomCode}`), { nightLogs: logs });
}

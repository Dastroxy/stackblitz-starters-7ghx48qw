import { db } from './firebase-config.js';
import { ref, onValue, update, get } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js';
import { renderBaseRole } from './roles/baseRoles.js';
import { renderDaybreakRole } from './roles/daybreakRoles.js';
import { renderVampireRole } from './roles/vampireRoles.js';
import { renderAlienRole } from './roles/alienRoles.js';
import { renderBonusRole } from './roles/bonusRoles.js';


let currentRoomCode = null;
let currentUserId = null;

// Role categories
const BASE_ROLES = [
    'Doppelgänger', 'Werewolf', 'Minion', 'Mason', 'Seer', 
    'Robber', 'Troublemaker', 'Drunk', 'Insomniac', 
    'Hunter', 'Tanner', 'Villager'
];

const DAYBREAK_ROLES = [
    'Sentinel', 'Apprentice Seer', 'Paranormal Investigator', 'Witch', 
    'Village Idiot', 'Revealer', 'Curator', 'Bodyguard', 
    'Alpha Wolf', 'Mystic Wolf', 'Dream Wolf'
];

const VAMPIRE_ROLES = [
    'Copycat', 'Vampire', 'Master', 'Count', 'Renfield', 
    'Cupid', 'Diseased', 'Instigator', 'Priest', 
    'Assassin', 'Apprentice Assassin', 'Marksman', 
    'Pickpocket', 'Gremlin'
];

const ALIEN_ROLES = ['Psychic', 'Exposer', 'Mortician'];

const BONUS_ROLES = [
    'Aura Seer', 'Prince', 'Cursed', 'Apprentice Tanner', 
    'Beholder', 'Squire', 'Thing', 'Nostradamus'
];

// Initialize night phase
export function initNightPhase(roomCode, userId) {
    currentRoomCode = roomCode;
    currentUserId = userId;
    
    const nightContainer = document.getElementById('night-container');
    nightContainer.style.display = 'block';
    
    onValue(ref(db, `rooms/${roomCode}/currentRoleTurn`), (snapshot) => {
        const currentRole = snapshot.val();
        checkIfMyTurn(roomCode, userId, currentRole);
    });
}

async function checkIfMyTurn(roomCode, userId, currentRole) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/players/${userId}`));
    const player = snapshot.val();
    
    if (player.role === currentRole && !player.actionComplete) {
        const playersSnapshot = await get(ref(db, `rooms/${roomCode}/players`));
        const players = playersSnapshot.val();
        await renderRoleAction(roomCode, userId, currentRole, players, player);
    } else {
        showWaitingScreen();
    }
}

function showWaitingScreen() {
    const container = document.getElementById('night-action-container');
    container.innerHTML = `
        <div class="waiting-screen">
            <h2>🌙 The Night Has Begun</h2>
            <p>Please perform your action when it is your turn.</p>
            <div class="moon-animation">🌕</div>
        </div>
    `;
}

async function renderRoleAction(roomCode, userId, role, players, currentPlayer) {
    // Route to appropriate module
    if (BASE_ROLES.includes(role)) {
        await renderBaseRole(role, roomCode, userId, players, currentPlayer);
    } else if (DAYBREAK_ROLES.includes(role)) {
        await renderDaybreakRole(role, roomCode, userId, players, currentPlayer);
    } else if (VAMPIRE_ROLES.includes(role)) {
        await renderVampireRole(role, roomCode, userId, players, currentPlayer);
    } else if (ALIEN_ROLES.includes(role)) {
        await renderAlienRole(role, roomCode, userId, players, currentPlayer);
    } else if (BONUS_ROLES.includes(role)) {
        await renderBonusRole(role, roomCode, userId, players, currentPlayer);
    } else {
        renderNoAction(role);
    }
}

function renderNoAction(role) {
    const container = document.getElementById('night-action-container');
    container.innerHTML = `
        <div class="role-action-card">
            <h2>${role}</h2>
            <p>You have no night action.</p>
        </div>
    `;
    setTimeout(() => completeAction(currentRoomCode, currentUserId), 2000);
}

export async function completeAction(roomCode, userId) {
    await update(ref(db, `rooms/${roomCode}/players/${userId}`), {
        actionComplete: true
    });
}

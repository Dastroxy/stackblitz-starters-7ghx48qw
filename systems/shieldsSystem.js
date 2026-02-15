import { db } from '../firebase-config.js';
import { ref, update, get } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js';

// Apply shield to a player (Sentinel action)
export async function applyShield(roomCode, playerId) {
    await update(ref(db, `rooms/${roomCode}/shields/${playerId}`), {
        shielded: true
    });
}

// Check if a specific player has a shield
export async function hasShield(roomCode, playerId) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/shields/${playerId}`));
    const shieldData = snapshot.val();
    return shieldData?.shielded || false;
}

// Get all shielded players (returns array of player IDs)
export async function getShieldedPlayers(roomCode) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/shields`));
    const shields = snapshot.val() || {};
    
    return Object.keys(shields).filter(playerId => shields[playerId].shielded);
}

// Get shielded players with names (for display)
export async function getShieldedPlayersWithNames(roomCode) {
    const snapshot = await get(ref(db, `rooms/${roomCode}`));
    const roomData = snapshot.val();
    const shields = roomData.shields || {};
    const players = roomData.players || {};
    
    return Object.entries(shields)
        .filter(([id, data]) => data.shielded)
        .map(([id, data]) => ({
            id,
            name: players[id]?.name
        }));
}

// Remove shield from a player
export async function removeShield(roomCode, playerId) {
    await update(ref(db, `rooms/${roomCode}/shields/${playerId}`), {
        shielded: false
    });
}

// Clear all shields (for new game)
export async function clearShields(roomCode) {
    await update(ref(db, `rooms/${roomCode}`), { shields: {} });
}

// Check if action can be performed on a player (blocked by shield)
export async function canPerformActionOn(roomCode, targetPlayerId, actionType) {
    const isShielded = await hasShield(roomCode, targetPlayerId);
    
    // Shield blocks: viewing cards, swapping cards, role changes
    const blockedActions = ['view', 'swap', 'steal', 'exchange', 'move'];
    
    if (isShielded && blockedActions.includes(actionType)) {
        return false;
    }
    
    return true;
}

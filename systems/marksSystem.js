import { db } from '../firebase-config.js';
import { ref, update, get } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js';

// Mark definitions with their effects
const MARK_EFFECTS = {
    'Mark of the Vampire': {
        description: 'You are on the Vampire team and win with the Vampires',
        team: 'evil',
        icon: '🧛'
    },
    'Mark of Fear': {
        description: 'You cannot wake up or participate in discussion phase',
        effect: 'SILENCED',
        icon: '😨'
    },
    'Mark of the Bat': {
        description: 'Does nothing (Renfield\'s mark)',
        effect: null,
        icon: '🦇'
    },
    'Mark of Love': {
        description: 'If one player with this mark dies, the other dies too',
        effect: 'LINKED',
        icon: '💘'
    },
    'Mark of the Traitor': {
        description: 'You only win if a player on your own team is killed',
        effect: 'TRAITOR',
        icon: '🗡️'
    },
    'Mark of Disease': {
        description: 'Anyone who votes for you cannot win, even if their team wins',
        effect: 'DISEASED',
        icon: '🤢'
    },
    'Mark of Clarity': {
        description: 'Default mark, has no effect. Cleanses other marks.',
        effect: null,
        icon: '✨'
    },
    'Mark of the Assassin': {
        description: 'The Assassin wins if you are killed',
        effect: 'ASSASSIN_TARGET',
        icon: '🎯'
    }
};

// Initialize all players with Mark of Clarity at game start
export async function initializeMarks(roomCode) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/players`));
    const players = snapshot.val() || {};
    
    const marks = {};
    Object.keys(players).forEach(playerId => {
        marks[playerId] = {
            mark: 'Mark of Clarity',
            visible: false
        };
    });
    
    await update(ref(db, `rooms/${roomCode}`), { marks });
}

// Apply a mark to a player
export async function applyMark(roomCode, playerId, markName) {
    await update(ref(db, `rooms/${roomCode}/marks/${playerId}`), {
        mark: markName,
        visible: false
    });
}

// Get a player's current mark
export async function getMark(roomCode, playerId) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/marks/${playerId}`));
    const markData = snapshot.val();
    return markData?.mark || 'Mark of Clarity';
}

// Get mark effect details
export function getMarkEffect(markName) {
    return MARK_EFFECTS[markName] || MARK_EFFECTS['Mark of Clarity'];
}

// Get all players with a specific mark
export async function getMarkedPlayers(roomCode, markName) {
    const snapshot = await get(ref(db, `rooms/${roomCode}`));
    const roomData = snapshot.val();
    const marks = roomData.marks || {};
    const players = roomData.players || {};
    
    return Object.entries(marks)
        .filter(([id, data]) => data.mark === markName)
        .map(([id, data]) => players[id]?.name)
        .filter(name => name);
}

// Get all marked players (any mark except Clarity)
export async function getAllMarkedPlayers(roomCode) {
    const snapshot = await get(ref(db, `rooms/${roomCode}`));
    const roomData = snapshot.val();
    const marks = roomData.marks || {};
    const players = roomData.players || {};
    
    return Object.entries(marks)
        .filter(([id, data]) => data.mark && data.mark !== 'Mark of Clarity')
        .map(([id, data]) => ({
            id,
            name: players[id]?.name,
            mark: data.mark
        }));
}

// Make player's mark visible to them (after night phase)
export async function revealMarkToPlayer(roomCode, playerId) {
    await update(ref(db, `rooms/${roomCode}/marks/${playerId}`), {
        visible: true
    });
}

// Reveal all marks (for results phase)
export async function revealAllMarks(roomCode) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/marks`));
    const marks = snapshot.val() || {};
    
    for (const playerId of Object.keys(marks)) {
        await update(ref(db, `rooms/${roomCode}/marks/${playerId}`), {
            visible: true
        });
    }
}

// Check if player has Mark of Fear
export async function hasMarkOfFear(roomCode, playerId) {
    const mark = await getMark(roomCode, playerId);
    return mark === 'Mark of Fear';
}

// Check if player has Mark of Love
export async function hasMarkOfLove(roomCode, playerId) {
    const mark = await getMark(roomCode, playerId);
    return mark === 'Mark of Love';
}

// Get Mark of Love partners
export async function getMarkOfLovePartners(roomCode) {
    const snapshot = await get(ref(db, `rooms/${roomCode}`));
    const roomData = snapshot.val();
    const marks = roomData.marks || {};
    
    return Object.entries(marks)
        .filter(([id, data]) => data.mark === 'Mark of Love')
        .map(([id, data]) => id);
}

// Check if player has Mark of Disease
export async function hasMarkOfDisease(roomCode, playerId) {
    const mark = await getMark(roomCode, playerId);
    return mark === 'Mark of Disease';
}

// Check if player is Assassin target
export async function isAssassinTarget(roomCode, playerId) {
    const mark = await getMark(roomCode, playerId);
    return mark === 'Mark of the Assassin';
}

// Clear all marks (for new game)
export async function clearMarks(roomCode) {
    await update(ref(db, `rooms/${roomCode}`), { marks: {} });
}

// Get all marks info for display
export function getAllMarksInfo() {
    return Object.entries(MARK_EFFECTS).map(([name, data]) => ({
        name,
        description: data.description,
        icon: data.icon,
        effect: data.effect || 'none'
    }));
}

import { db } from './firebase-config.js';
import { 
    collection, 
    doc, 
    setDoc, 
    getDoc,
    getDocs,
    updateDoc, 
    onSnapshot,
    query,
    where
} from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js';

// ============================================
// ROOM FUNCTIONS
// ============================================

export async function createRoom(roomCode, hostId) {
    const roomRef = doc(db, 'rooms', roomCode);
    await setDoc(roomRef, {
        roomCode,
        hostId,
        phase: 'lobby',
        playerCount: 0,
        selectedRoles: [],
        nightPhase: {
            currentRoleIndex: 0,
            wakeOrder: [],
            isComplete: false
        },
        centerCards: [],
        createdAt: new Date()
    });
    return roomCode;
}

export async function getRoom(roomCode) {
    const roomRef = doc(db, 'rooms', roomCode);
    const roomSnap = await getDoc(roomRef);
    if (!roomSnap.exists()) {
        throw new Error('Room not found');
    }
    return roomSnap.data();
}

export function listenToRoom(roomCode, callback) {
    const roomRef = doc(db, 'rooms', roomCode);
    return onSnapshot(roomRef, (snapshot) => {
        if (snapshot.exists()) {
            callback(snapshot.data());
        } else {
            callback(null);
        }
    });
}

export async function updateRoomPhase(roomCode, phase) {
    const roomRef = doc(db, 'rooms', roomCode);
    await updateDoc(roomRef, { phase });
}

export async function updateRoom(roomCode, data) {
    const roomRef = doc(db, 'rooms', roomCode);
    await updateDoc(roomRef, data);
}

// ============================================
// PLAYER FUNCTIONS
// ============================================

export async function joinRoom(roomCode, playerId, displayName) {
    const playerRef = doc(db, 'players', `${roomCode}_${playerId}`);
    const roomRef = doc(db, 'rooms', roomCode);
    
    const roomSnap = await getDoc(roomRef);
    if (!roomSnap.exists()) {
        throw new Error('Room not found');
    }
    
    const roomData = roomSnap.data();
    const playerSnap = await getDoc(playerRef);
    if (playerSnap.exists()) {
        console.log('Player already in room');
        return;
    }
    
    const isHost = roomData.hostId === playerId;
    
    await setDoc(playerRef, {
        roomCode,
        playerId,
        displayName,
        seatNumber: null,
        originalRole: null,
        currentRole: null,
        isHost,
        hasActed: false,
        hasVoted: false,
        isReady: false,
        joinedAt: new Date()
    });
    
    await updateDoc(roomRef, {
        playerCount: roomData.playerCount + 1
    });
}

export async function getPlayers(roomCode) {
    const playersQuery = query(
        collection(db, 'players'),
        where('roomCode', '==', roomCode)
    );
    const snapshot = await getDocs(playersQuery);
    return snapshot.docs.map(doc => doc.data());
}

export function listenToPlayers(roomCode, callback) {
    const playersQuery = query(
        collection(db, 'players'),
        where('roomCode', '==', roomCode)
    );
    return onSnapshot(playersQuery, (snapshot) => {
        const players = snapshot.docs.map(doc => doc.data());
        callback(players);
    });
}

export async function getPlayer(roomCode, playerId) {
    const playerRef = doc(db, 'players', `${roomCode}_${playerId}`);
    const playerSnap = await getDoc(playerRef);
    if (!playerSnap.exists()) {
        throw new Error('Player not found');
    }
    return playerSnap.data();
}

export function listenToPlayer(roomCode, playerId, callback) {
    const playerRef = doc(db, 'players', `${roomCode}_${playerId}`);
    return onSnapshot(playerRef, (snapshot) => {
        if (snapshot.exists()) {
            callback(snapshot.data());
        } else {
            callback(null);
        }
    });
}

export async function updatePlayer(roomCode, playerId, data) {
    const playerRef = doc(db, 'players', `${roomCode}_${playerId}`);
    await updateDoc(playerRef, data);
}

// ============================================
// SEATING FUNCTIONS
// ============================================

export async function updatePlayerSeat(roomCode, playerId, seatNumber) {
    const playerRef = doc(db, 'players', `${roomCode}_${playerId}`);
    await updateDoc(playerRef, { seatNumber });
}

export async function checkAllSeated(roomCode) {
    const players = await getPlayers(roomCode);
    return players.every(p => p.seatNumber !== null && p.seatNumber !== undefined);
}

// ============================================
// ROLE SELECTION FUNCTIONS
// ============================================

export async function selectRoles(roomCode, roles) {
    const roomRef = doc(db, 'rooms', roomCode);
    await updateDoc(roomRef, { selectedRoles: roles });
}

// ============================================
// NIGHT PHASE FUNCTIONS (WITH AUTO-SKIP)
// ============================================

export async function initializeNightPhase(roomCode, wakeOrder) {
    const roomRef = doc(db, 'rooms', roomCode);
    await updateDoc(roomRef, {
        'nightPhase.currentRoleIndex': 0,
        'nightPhase.wakeOrder': wakeOrder,
        'nightPhase.isComplete': false
    });
}

export async function advanceNightPhase(roomCode) {
    const roomData = await getRoom(roomCode);
    let nextIndex = roomData.nightPhase.currentRoleIndex + 1;
    const wakeOrder = roomData.nightPhase.wakeOrder;
    const players = await getPlayers(roomCode);
    
    // Auto-skip roles that are only in center cards
    while (nextIndex < wakeOrder.length) {
        const nextRole = wakeOrder[nextIndex];
        
        // Check if any player has this role
        const roleInPlay = players.some(p => {
            const pRole = p.currentRole || p.originalRole;
            return pRole === nextRole;
        });
        
        if (roleInPlay) {
            // Found a role assigned to a player, stop here
            break;
        } else {
            // Role is only in center, skip to next
            console.log(`${nextRole} is in center, auto-skipping...`);
            nextIndex++;
        }
    }
    
    if (nextIndex >= wakeOrder.length) {
        // Night phase complete, move to discussion
        const discussionEndTime = new Date(Date.now() + 5 * 60 * 1000);
        const roomRef = doc(db, 'rooms', roomCode);
        await updateDoc(roomRef, {
            phase: 'discussion',
            discussionEndTime,
            'nightPhase.isComplete': true
        });
    } else {
        // Move to next active role
        const roomRef = doc(db, 'rooms', roomCode);
        await updateDoc(roomRef, {
            'nightPhase.currentRoleIndex': nextIndex
        });
    }
}

export async function recordNightAction(roomCode, playerId, actionData) {
    const actionId = `${roomCode}_${Date.now()}_${playerId}`;
    const actionRef = doc(db, 'nightActions', actionId);
    await setDoc(actionRef, {
        roomCode,
        playerId,
        ...actionData,
        timestamp: new Date()
    });
}

export async function getNightActions(roomCode) {
    const actionsQuery = query(
        collection(db, 'nightActions'),
        where('roomCode', '==', roomCode)
    );
    const snapshot = await getDocs(actionsQuery);
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    }));
}

export async function updatePlayerAction(roomCode, playerId, hasActed) {
    const playerRef = doc(db, 'players', `${roomCode}_${playerId}`);
    await updateDoc(playerRef, { hasActed });
}

// ============================================
// VOTING FUNCTIONS
// ============================================

export async function submitVote(roomCode, voterId, votedFor) {
    const voteRef = doc(db, 'votes', `${roomCode}_${voterId}`);
    await setDoc(voteRef, {
        roomCode,
        voterId,
        votedFor,
        timestamp: new Date()
    });
    
    const playerRef = doc(db, 'players', `${roomCode}_${voterId}`);
    await updateDoc(playerRef, { hasVoted: true });
}

export async function getVotes(roomCode) {
    const votesQuery = query(
        collection(db, 'votes'),
        where('roomCode', '==', roomCode)
    );
    const snapshot = await getDocs(votesQuery);
    return snapshot.docs.map(doc => doc.data());
}

export async function checkAllVoted(roomCode) {
    const players = await getPlayers(roomCode);
    return players.every(p => p.hasVoted === true);
}

// ============================================
// RESULTS FUNCTIONS
// ============================================

export async function saveGameResults(roomCode, resultsData) {
    const resultsRef = doc(db, 'gameResults', roomCode);
    await setDoc(resultsRef, {
        roomCode,
        ...resultsData,
        calculatedAt: new Date()
    });
}

export async function getGameResults(roomCode) {
    const resultsRef = doc(db, 'gameResults', roomCode);
    const resultsSnap = await getDoc(resultsRef);
    if (!resultsSnap.exists()) {
        throw new Error('Results not found');
    }
    return resultsSnap.data();
}

export function listenToGameResults(roomCode, callback) {
    const resultsRef = doc(db, 'gameResults', roomCode);
    return onSnapshot(resultsRef, (snapshot) => {
        if (snapshot.exists()) {
            callback(snapshot.data());
        } else {
            callback(null);
        }
    });
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

export async function resetRoom(roomCode) {
    const roomRef = doc(db, 'rooms', roomCode);
    await updateDoc(roomRef, {
        phase: 'roleSelection',
        selectedRoles: [],
        nightPhase: {
            currentRoleIndex: 0,
            wakeOrder: [],
            isComplete: false
        },
        discussionEndTime: null,
        centerCards: []
    });
    
    const players = await getPlayers(roomCode);
    const updatePromises = [];
    
    for (const player of players) {
        const playerRef = doc(db, 'players', `${roomCode}_${player.playerId}`);
        updatePromises.push(
            updateDoc(playerRef, {
                originalRole: null,
                currentRole: null,
                hasActed: false,
                hasVoted: false,
                isReady: false
            })
        );
    }
    
    await Promise.all(updatePromises);
}

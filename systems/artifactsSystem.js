import { db } from '../firebase-config.js';
import { ref, update, get } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js';

// Artifact definitions with their effects
const ARTIFACT_EFFECTS = {
    // Base Daybreak Artifacts
    'Claw of the Werewolf': { type: 'role', newRole: 'Werewolf' },
    'Cudgel of the Tanner': { type: 'role', newRole: 'Tanner' },
    'Brand of the Villager': { type: 'role', newRole: 'Villager' },
    'Mask of Muting': { type: 'special', effect: 'MUTED' },
    'Void of Nothingness': { type: 'none', effect: null },
    
    // Bonus Pack Artifacts
    'Bow of the Hunter': { type: 'role', newRole: 'Hunter' },
    'Sword of the Bodyguard': { type: 'role', newRole: 'Bodyguard' },
    'Cloak of the Prince': { type: 'role', newRole: 'Prince' },
    'Mist of the Vampire': { type: 'role', newRole: 'Vampire' },
    'Dagger of the Traitor': { type: 'special', effect: 'TRAITOR' }
};

// Get artifact effect
export function getArtifactEffect(artifactName) {
    return ARTIFACT_EFFECTS[artifactName] || { type: 'none', effect: null };
}

// Apply all artifacts after night phase ends
export async function applyAllArtifacts(roomCode) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/artifacts`));
    const artifacts = snapshot.val() || {};

    for (const [playerId, artifactData] of Object.entries(artifacts)) {
        if (artifactData.artifact) {
            const effect = getArtifactEffect(artifactData.artifact);
            
            // Apply role-changing artifacts
            if (effect.type === 'role' && effect.newRole) {
                await update(ref(db, `rooms/${roomCode}/players/${playerId}`), {
                    role: effect.newRole,
                    artifactApplied: true
                });
            }
            
            // Mark special effect artifacts
            if (effect.type === 'special') {
                await update(ref(db, `rooms/${roomCode}/players/${playerId}`), {
                    artifactEffect: effect.effect,
                    artifactApplied: true
                });
            }

            // Reveal artifact to that player
            await update(ref(db, `rooms/${roomCode}/artifacts/${playerId}`), {
                revealed: true
            });
        }
    }
}

// Get player's artifact
export async function getPlayerArtifact(roomCode, playerId) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/artifacts/${playerId}`));
    return snapshot.val();
}

// Check if player has artifact
export async function hasArtifact(roomCode, playerId) {
    const artifact = await getPlayerArtifact(roomCode, playerId);
    return artifact && artifact.artifact;
}

// Check if player is muted (Mask of Muting)
export async function isMuted(roomCode, playerId) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/players/${playerId}`));
    const player = snapshot.val();
    return player?.artifactEffect === 'MUTED';
}

// Check if player is traitor (Dagger of Traitor)
export async function isTraitor(roomCode, playerId) {
    const snapshot = await get(ref(db, `rooms/${roomCode}/players/${playerId}`));
    const player = snapshot.val();
    return player?.artifactEffect === 'TRAITOR';
}

// Clear all artifacts (for new game)
export async function clearArtifacts(roomCode) {
    await update(ref(db, `rooms/${roomCode}`), { 
        artifacts: {},
        selectedArtifacts: null
    });
}

// Get all artifacts info for display
export function getAllArtifactsInfo() {
    return {
        base: [
            { name: 'Claw of the Werewolf', description: 'Turns someone into a Werewolf', icon: '🐺' },
            { name: 'Cudgel of the Tanner', description: 'Turns someone into a Tanner', icon: '🎭' },
            { name: 'Brand of the Villager', description: 'Turns someone into a Villager', icon: '👤' },
            { name: 'Mask of Muting', description: 'Makes someone unable to talk', icon: '🤐' },
            { name: 'Void of Nothingness', description: 'Does nothing', icon: '⚫' }
        ],
        bonus: [
            { name: 'Bow of the Hunter', description: 'Turns a player into a Hunter', icon: '🏹' },
            { name: 'Sword of the Bodyguard', description: 'Turns a player into a Bodyguard', icon: '🛡️' },
            { name: 'Cloak of the Prince', description: 'Turns a player into a Prince', icon: '👑' },
            { name: 'Mist of the Vampire', description: 'Turns a player into a Vampire', icon: '🧛' },
            { name: 'Dagger of the Traitor', description: 'Turns a player into a Traitor who wants to kill their team', icon: '🗡️' }
        ]
    };
}

// Get artifacts for role selection (host selects which artifacts to use)
export async function setSelectedArtifacts(roomCode, selectedArtifacts) {
    await update(ref(db, `rooms/${roomCode}`), {
        selectedArtifacts: selectedArtifacts
    });
}

// Get list of players with artifacts for display
export async function getArtifactHolders(roomCode) {
    const snapshot = await get(ref(db, `rooms/${roomCode}`));
    const roomData = snapshot.val();
    const artifacts = roomData.artifacts || {};
    const players = roomData.players || {};
    
    return Object.entries(artifacts)
        .filter(([id, data]) => data.artifact)
        .map(([id, data]) => ({
            playerId: id,
            playerName: players[id]?.name,
            artifact: data.artifact,
            revealed: data.revealed || false
        }));
}

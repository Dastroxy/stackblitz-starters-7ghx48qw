import { listenToRoom, listenToPlayers, getPlayers, updatePlayer, updateRoom, updateRoomPhase } from './firestore.js';
import { getUserId } from './auth.js';
import { createInfoButtons } from './infoViewers.js';

let unsubscribeRoom = null;
let unsubscribePlayers = null;

export function renderVoting(roomCode) {
    const app = document.getElementById('app');
    const userId = getUserId();
    
    app.innerHTML = `
        <div class="container">
            <h2>🗳️ Voting Phase</h2>
            <p style="text-align: center; font-size: 14px; opacity: 0.8; margin-bottom: 30px;">
                Vote for who you think should be eliminated
            </p>
            <div id="votingContent"></div>
        </div>
    `;
    
    createInfoButtons(roomCode);
    loadVotingScreen(roomCode, userId);
    
    if (unsubscribeRoom) unsubscribeRoom();
    if (unsubscribePlayers) unsubscribePlayers();
    
    // CRITICAL FIX: Use listenToPlayers instead of listenToRoom
    unsubscribePlayers = listenToPlayers(roomCode, async (players) => {
        const votedCount = players.filter(p => p.votedFor).length;
        const totalPlayers = players.length;
        
        console.log('Vote check:', votedCount, '/', totalPlayers);
        
        if (votedCount === totalPlayers && totalPlayers > 0) {
            console.log('All players voted, calculating results...');
            cleanup();
            setTimeout(async () => {
                await calculateResults(roomCode, players);
            }, 1000);
        }
    });
}

async function loadVotingScreen(roomCode, userId) {
    const players = await getPlayers(roomCode);
    const currentPlayer = players.find(p => p.playerId === userId);
    const hasVoted = currentPlayer?.votedFor;
    
    const votingContent = document.getElementById('votingContent');
    
    if (hasVoted) {
        const votedPlayer = players.find(p => p.playerId === hasVoted);
        votingContent.innerHTML = `
            <div style="text-align: center; padding: 40px 20px;">
                <div style="font-size: 80px; margin-bottom: 20px;">✅</div>
                <p style="font-size: 18px; margin-bottom: 10px;">You voted for:</p>
                <p style="font-size: 24px; font-weight: bold; color: #ffd700;">${votedPlayer?.displayName}</p>
                <p style="font-size: 14px; opacity: 0.7; margin-top: 20px;">Waiting for others to vote...</p>
                <div class="spinner" style="margin-top: 30px;"></div>
            </div>
        `;
    } else {
        const otherPlayers = players.filter(p => p.playerId !== userId);
        
        votingContent.innerHTML = `
            <div style="display: flex; flex-direction: column; gap: 12px; max-width: 400px; margin: 0 auto;">
                ${otherPlayers.map(p => `
                    <button class="player-select-btn" data-player-id="${p.playerId}" data-player-name="${p.displayName}"
                        style="display: flex; justify-content: space-between; align-items: center;">
                        <span>${p.displayName}</span>
                        <span style="font-size: 20px;">🎯</span>
                    </button>
                `).join('')}
            </div>
        `;
        
        document.querySelectorAll('.player-select-btn').forEach(btn => {
            btn.onclick = async () => {
                const targetId = btn.dataset.playerId;
                const targetName = btn.dataset.playerName;
                
                await updatePlayer(roomCode, userId, { votedFor: targetId });
                
                votingContent.innerHTML = `
                    <div style="text-align: center; padding: 40px 20px;">
                        <div style="font-size: 80px; margin-bottom: 20px;">✅</div>
                        <p style="font-size: 18px; margin-bottom: 10px;">You voted for:</p>
                        <p style="font-size: 24px; font-weight: bold; color: #ffd700;">${targetName}</p>
                        <p style="font-size: 14px; opacity: 0.7; margin-top: 20px;">Waiting for others to vote...</p>
                        <div class="spinner" style="margin-top: 30px;"></div>
                    </div>
                `;
            };
        });
    }
}

async function calculateResults(roomCode, players) {
    console.log('Calculating results...');
    
    // Count votes
    const voteCounts = {};
    players.forEach(p => {
        if (p.votedFor) {
            voteCounts[p.votedFor] = (voteCounts[p.votedFor] || 0) + 1;
        }
    });
    
    console.log('Vote counts:', voteCounts);
    
    // Find max votes
    const maxVotes = Object.values(voteCounts).length > 0 ? Math.max(...Object.values(voteCounts)) : 0;
    const eliminated = Object.keys(voteCounts).filter(id => voteCounts[id] === maxVotes);
    
    // Determine winners
    const eliminatedPlayers = players.filter(p => eliminated.includes(p.playerId));
    const werewolvesEliminated = eliminatedPlayers.some(p => 
        ['Werewolf', 'Alpha Wolf', 'Mystic Wolf'].includes(p.currentRole || p.originalRole)
    );
    
    let winner = 'Village';
    if (eliminatedPlayers.length === 0 || maxVotes === 0) {
        // No one died - werewolves win if any werewolf alive
        const hasWerewolf = players.some(p => 
            ['Werewolf', 'Alpha Wolf', 'Mystic Wolf'].includes(p.currentRole || p.originalRole)
        );
        winner = hasWerewolf ? 'Werewolves' : 'Village';
    } else if (werewolvesEliminated) {
        winner = 'Village';
    } else {
        winner = 'Werewolves';
    }
    
    console.log('Winner:', winner, 'Eliminated:', eliminated);
    
    // CRITICAL FIX: Use updateRoom to set results data AND updateRoomPhase
    try {
        await updateRoom(roomCode, {
            eliminated,
            winner,
            voteCounts
        });
        
        await updateRoomPhase(roomCode, 'results');
        console.log('Successfully moved to results phase');
    } catch (error) {
        console.error('Error updating results:', error);
    }
}

function cleanup() {
    if (unsubscribeRoom) {
        unsubscribeRoom();
        unsubscribeRoom = null;
    }
    if (unsubscribePlayers) {
        unsubscribePlayers();
        unsubscribePlayers = null;
    }
}

import { getRoom, getPlayers, getNightActions, updateRoomPhase, updatePlayer } from './firestore.js';
import { TEAM_COLORS } from './constants.js';

export async function renderResults(roomCode) {
    const app = document.getElementById('app');
    const roomData = await getRoom(roomCode);
    const players = await getPlayers(roomCode);
    const nightActions = await getNightActions(roomCode);
    
    const winner = roomData.winner || 'Unknown';
    const eliminated = roomData.eliminated || [];
    const voteCounts = roomData.voteCounts || {};
    
    const teams = {
        Village: [],
        Werewolves: [],
        Other: []
    };
    
    players.forEach(p => {
        const role = p.currentRole || p.originalRole;
        if (['Werewolf', 'Alpha Wolf', 'Mystic Wolf', 'Minion'].includes(role)) {
            teams.Werewolves.push(p);
        } else if (['Tanner'].includes(role)) {
            teams.Other.push(p);
        } else {
            teams.Village.push(p);
        }
    });
    
    app.innerHTML = `
        <div class="container">
            <h2>🏆 Game Results</h2>
            
            <div style="text-align: center; margin: 30px 0; padding: 30px; 
                background: linear-gradient(135deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.2));
                border-radius: 20px; border: 2px solid ${winner === 'Village' ? '#10b981' : '#ef4444'};">
                <div style="font-size: 80px; margin-bottom: 20px;">
                    ${winner === 'Village' ? '👥' : '🐺'}
                </div>
                <h3 style="font-size: 32px; margin-bottom: 10px; color: ${winner === 'Village' ? '#10b981' : '#ef4444'};">
                    ${winner} Wins!
                </h3>
                ${eliminated.length > 0 ? `
                    <p style="font-size: 14px; opacity: 0.8; margin-top: 10px;">
                        Eliminated: ${eliminated.map(id => players.find(p => p.playerId === id)?.displayName).join(', ')}
                    </p>
                ` : `
                    <p style="font-size: 14px; opacity: 0.8; margin-top: 10px;">No one was eliminated</p>
                `}
            </div>
            
            <h3 style="text-align: center; margin: 30px 0 20px 0;">Final Roles</h3>
            
            ${Object.entries(teams).map(([teamName, teamPlayers]) => {
                if (teamPlayers.length === 0) return '';
                const color = teamName === 'Village' ? '#10b981' : teamName === 'Werewolves' ? '#ef4444' : '#f59e0b';
                return `
                    <div style="margin-bottom: 30px;">
                        <h4 style="text-align: center; color: ${color}; margin-bottom: 15px;">
                            ${teamName === 'Village' ? '👥' : teamName === 'Werewolves' ? '🐺' : '🎭'} ${teamName}
                        </h4>
                        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px;">
                            ${teamPlayers.map(p => {
                                const role = p.currentRole || p.originalRole;
                                const isEliminated = eliminated.includes(p.playerId);
                                const votes = voteCounts[p.playerId] || 0;
                                return `
                                    <div style="
                                        background: ${isEliminated ? 'rgba(239, 68, 68, 0.2)' : 'rgba(26, 31, 58, 0.8)'};
                                        border: 2px solid ${isEliminated ? '#ef4444' : color};
                                        border-radius: 12px;
                                        padding: 16px;
                                        text-align: center;
                                        ${isEliminated ? 'opacity: 0.7;' : ''}">
                                        <div style="font-size: 14px; font-weight: bold; margin-bottom: 8px;">
                                            ${p.displayName}
                                        </div>
                                        <div style="font-size: 12px; color: ${color}; margin-bottom: 4px;">
                                            ${role}
                                        </div>
                                        ${votes > 0 ? `
                                            <div style="font-size: 10px; opacity: 0.7;">
                                                ${votes} vote${votes > 1 ? 's' : ''}
                                            </div>
                                        ` : ''}
                                        ${isEliminated ? `
                                            <div style="font-size: 10px; color: #ef4444; margin-top: 4px;">
                                                ☠️ Eliminated
                                            </div>
                                        ` : ''}
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                `;
            }).join('')}
            
            <h3 style="text-align: center; margin: 40px 0 20px 0;">📜 Night Log</h3>
            <div style="background: rgba(26, 31, 58, 0.8); border-radius: 16px; padding: 20px; border: 1px solid rgba(102, 126, 234, 0.3);">
                ${nightActions.length > 0 ? nightActions.map((action, i) => {
                    const player = players.find(p => p.playerId === action.playerId);
                    return `
                        <div style="margin-bottom: 16px; padding: 16px; background: rgba(102, 126, 234, 0.1); border-radius: 12px; border-left: 4px solid #667eea;">
                            <div style="font-size: 12px; opacity: 0.6; margin-bottom: 4px;">Step ${i + 1}</div>
                            <div style="font-weight: bold; margin-bottom: 8px;">
                                ${player?.displayName || 'Unknown'} - ${action.role}
                            </div>
                            <div style="font-size: 14px; opacity: 0.9;">
                                ${formatNightAction(action, players)}
                            </div>
                        </div>
                    `;
                }).join('') : '<p style="text-align: center; opacity: 0.7;">No night actions recorded</p>'}
            </div>
            
            <button id="playAgainBtn" style="margin-top: 40px; background: linear-gradient(135deg, #10b981 0%, #059669 100%);">
                🔄 Play Again
            </button>
        </div>
    `;
    
    document.getElementById('playAgainBtn').onclick = async () => {
        for (const player of players) {
            await updatePlayer(roomCode, player.playerId, {
                originalRole: null,
                currentRole: null,
                hasActed: false,
                votedFor: null,
                readyToVote: false,
                seatNumber: player.seatNumber
            });
        }
        
        await updateRoomPhase(roomCode, 'lobby');
    };
}

function formatNightAction(action, players) {
    switch(action.action) {
        case 'viewPlayer':
            return `👁️ Viewed ${action.targetPlayerName || 'Unknown'}'s card: ${action.viewedRole || 'Unknown'}`;
        case 'viewCenter':
            return `👁️ Viewed center cards ${action.centerPositions || '?'}: ${action.viewedRoles?.join(', ') || 'Unknown'}`;
        case 'swap':
            if (action.role === 'Robber') {
                return `🎭 Swapped cards with ${action.targetPlayerName || 'Unknown'}, became ${action.newRole || 'Unknown'}`;
            } else {
                return `🔄 Swapped ${action.player1Name || 'Unknown'} and ${action.player2Name || 'Unknown'}'s cards`;
            }
        case 'swapWithCenter':
            return `🍺 Swapped card with center position ${action.centerPosition || '?'}`;
        case 'viewOwnCard':
            return `😴 Checked own card: ${action.viewedRole || 'Unknown'}`;
        case 'seeWerewolves':
            return `${action.role === 'Minion' ? '😈' : '🐺'} Saw werewolves: ${action.werewolves?.join(', ') || 'None'}`;
        case 'seeMasons':
            return `🔨 Saw other Mason: ${action.otherMason || 'None (in center)'}`;
        case 'viewCenter':
            if (action.isLoneWolf) {
                return `🐺 Lone wolf viewed center card ${action.centerPosition || '?'}: ${action.viewedRole || 'Unknown'}`;
            }
            return 'Viewed center';
        case 'skip':
            return `Chose not to use ability`;
        default:
            return `No action taken`;
    }
}

import { listenToRoom } from './firestore.js';
import { renderLobby } from './lobby.js';
import { renderSeating } from './seating.js';
import { renderRoleSelection } from './roleSelection.js';
import { renderRoleReveal } from './roleReveal.js';
import { renderNight } from './night.js';
import { renderDiscussion } from './discussion.js';
import { renderVoting } from './voting.js';
import { renderResults } from './results.js';
import { removeInfoButtons } from './infoViewers.js';

let unsubscribeRoom = null;

export function startGameRouter(roomCode) {
    if (unsubscribeRoom) {
        unsubscribeRoom();
    }
    
    console.log('Starting game router for room:', roomCode);
    
    unsubscribeRoom = listenToRoom(roomCode, (roomData) => {
        if (!roomData) {
            console.error('Room data not found');
            return;
        }
        
        console.log('Current phase:', roomData.phase);
        
        switch(roomData.phase) {
            case 'lobby':
                removeInfoButtons();
                renderLobby(roomCode);
                break;
                
            case 'seating':
                removeInfoButtons();
                renderSeating(roomCode);
                break;
                
            case 'roleSelection':
                removeInfoButtons();
                renderRoleSelection(roomCode);
                break;
                
            case 'roleReveal':
                removeInfoButtons();
                renderRoleReveal(roomCode);
                break;
                
            case 'night':
                renderNight(roomCode);
                break;
                
            case 'discussion':
                renderDiscussion(roomCode);
                break;
                
            case 'voting':
                renderVoting(roomCode);
                break;
                
            case 'results':
                removeInfoButtons();
                renderResults(roomCode);
                break;
                
            default:
                console.warn('Unknown phase:', roomData.phase);
                renderLobby(roomCode);
        }
    });
}

export function cleanupRouter() {
    if (unsubscribeRoom) {
        unsubscribeRoom();
        unsubscribeRoom = null;
    }
    removeInfoButtons();
}

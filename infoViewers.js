import { getPlayers, getRoom } from './firestore.js';
import { getUserId } from './auth.js';
import { ALL_ROLES, TEAM_COLORS, ROLE_INFO } from './constants.js';

export function createInfoButtons(roomCode) {
    document.querySelectorAll('.info-viewer-btn').forEach(btn => btn.remove());
    
    const roleInfoBtn = document.createElement('button');
    roleInfoBtn.id = 'roleInfoBtn';
    roleInfoBtn.className = 'info-viewer-btn';
    roleInfoBtn.innerHTML = '🎭';
    roleInfoBtn.title = 'View Selected Roles';
    roleInfoBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: 3px solid rgba(255, 215, 0, 0.5);
        font-size: 28px;
        cursor: pointer;
        box-shadow: 0 5px 20px rgba(0, 0, 0, 0.5);
        z-index: 999;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s;
    `;
    
    const seatInfoBtn = document.createElement('button');
    seatInfoBtn.id = 'seatInfoBtn';
    seatInfoBtn.className = 'info-viewer-btn';
    seatInfoBtn.innerHTML = '👥';
    seatInfoBtn.title = 'View Seating Order';
    seatInfoBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 90px;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        border: 3px solid rgba(255, 215, 0, 0.5);
        font-size: 28px;
        cursor: pointer;
        box-shadow: 0 5px 20px rgba(0, 0, 0, 0.5);
        z-index: 999;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s;
    `;
    
    [roleInfoBtn, seatInfoBtn].forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            btn.style.transform = 'scale(1.1)';
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'scale(1)';
        });
    });
    
    roleInfoBtn.onclick = () => showRoleInfoModal(roomCode);
    seatInfoBtn.onclick = () => showSeatInfoModal(roomCode);
    
    document.body.appendChild(roleInfoBtn);
    document.body.appendChild(seatInfoBtn);
}

export function removeInfoButtons() {
    document.querySelectorAll('.info-viewer-btn').forEach(btn => btn.remove());
    const modal = document.getElementById('infoViewerModal');
    if (modal) modal.remove();
}

async function showRoleInfoModal(roomCode) {
    const roomData = await getRoom(roomCode);
    const selectedRoles = roomData.selectedRoles || [];
    const uniqueRoles = [...new Set(selectedRoles)];
    
    showModal('Selected Roles', `
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); 
            gap: 16px; max-height: 60vh; overflow-y: auto; padding: 4px;">
            ${uniqueRoles.map(roleName => {
                const role = ALL_ROLES.find(r => r.name === roleName);
                const color = TEAM_COLORS[role.team];
                const info = ROLE_INFO[roleName] || 'No description available.';
                const count = selectedRoles.filter(r => r === roleName).length;
                
                return `
                    <div style="background: linear-gradient(135deg, rgba(26, 31, 58, 0.8), rgba(21, 25, 50, 0.8)); 
                        padding: 20px; border-radius: 16px; 
                        border: 2px solid ${color}; 
                        box-shadow: 0 8px 24px rgba(0,0,0,0.3);
                        transition: all 0.3s;">
                        
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                            <h3 style="color: ${color}; margin: 0; font-size: 20px; font-weight: 700;">
                                ${roleName}
                            </h3>
                            ${count > 1 ? `
                                <div style="background: ${color}; padding: 4px 10px; border-radius: 12px; 
                                    font-size: 12px; font-weight: 600;">
                                    ×${count}
                                </div>
                            ` : ''}
                        </div>
                        
                        <div style="display: inline-block; background: rgba(102, 126, 234, 0.2); 
                            padding: 4px 12px; border-radius: 8px; font-size: 12px; 
                            color: ${color}; margin-bottom: 12px; font-weight: 600;">
                            ${role.team}
                        </div>
                        
                        <p style="font-size: 14px; line-height: 1.6; color: #a0aec0; margin: 0;">
                            ${info}
                        </p>
                    </div>
                `;
            }).join('')}
        </div>
    `);
}

async function showSeatInfoModal(roomCode) {
    const players = await getPlayers(roomCode);
    const userId = getUserId();
    const sortedPlayers = players.sort((a, b) => (a.seatNumber || 0) - (b.seatNumber || 0));
    
    showModal('Seating Order', `
        <div style="max-width: 500px; margin: 0 auto;">
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px;">
                ${sortedPlayers.map(player => {
                    const isMe = player.playerId === userId;
                    return `
                        <div style="
                            aspect-ratio: 1;
                            background: ${isMe ? 'linear-gradient(135deg, #667eea, #764ba2)' : 'rgba(26, 31, 58, 0.8)'};
                            border: 2px solid ${isMe ? '#667eea' : 'rgba(102, 126, 234, 0.3)'};
                            border-radius: 16px;
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            justify-content: center;
                            padding: 12px;
                            box-shadow: 0 4px 16px rgba(0,0,0,0.3);
                            position: relative;">
                            
                            <div style="
                                position: absolute;
                                top: 8px;
                                right: 8px;
                                width: 24px;
                                height: 24px;
                                background: ${isMe ? 'rgba(255,255,255,0.3)' : 'rgba(102, 126, 234, 0.3)'};
                                border-radius: 50%;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                font-size: 12px;
                                font-weight: 700;">
                                ${player.seatNumber}
                            </div>
                            
                            <div style="font-size: 32px; margin-bottom: 8px;">
                                ${isMe ? '👤' : '🧑'}
                            </div>
                            
                            <div style="font-size: 13px; font-weight: 600; text-align: center; 
                                overflow: hidden; text-overflow: ellipsis; white-space: nowrap; width: 100%;">
                                ${player.displayName}
                            </div>
                            
                            ${player.isHost ? `
                                <div style="font-size: 10px; margin-top: 4px; opacity: 0.8;">
                                    👑 Host
                                </div>
                            ` : ''}
                            
                            ${isMe ? `
                                <div style="font-size: 10px; margin-top: 4px; background: rgba(255,255,255,0.2); 
                                    padding: 2px 8px; border-radius: 8px;">
                                    You
                                </div>
                            ` : ''}
                        </div>
                    `;
                }).join('')}
            </div>
            
            <div style="background: rgba(26, 31, 58, 0.5); padding: 12px; border-radius: 12px; 
                font-size: 12px; text-align: center; opacity: 0.7;">
                <span style="color: #667eea;">● </span> Your seat
                <span style="margin: 0 12px;">|</span>
                <span>👑 Host</span>
            </div>
        </div>
    `);
}

function showModal(title, content) {
    let modal = document.getElementById('infoViewerModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'infoViewerModal';
        document.body.appendChild(modal);
    }
    
    modal.style.display = 'block';
    modal.innerHTML = `
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.85);
            display: flex; align-items: center; justify-content: center; z-index: 10000; padding: 20px; backdrop-filter: blur(5px);"
            onclick="document.getElementById('infoViewerModal').style.display='none';">
            <div style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); border-radius: 20px;
                padding: 30px; max-width: 500px; width: 100%; max-height: 80vh; overflow-y: auto; 
                border: 2px solid rgba(255,215,0,0.3); box-shadow: 0 20px 60px rgba(0,0,0,0.5);"
                onclick="event.stopPropagation();">
                <h2 style="text-align: center; margin-bottom: 20px; color: #ffd700; font-size: 24px;">${title}</h2>
                ${content}
                <button onclick="document.getElementById('infoViewerModal').style.display='none';"
                    style="width: 100%; margin-top: 20px; padding: 15px; font-size: 16px;
                    background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%); border-radius: 10px;">
                    Close
                </button>
            </div>
        </div>
    `;
}

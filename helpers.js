export function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function getShareableLink(roomCode) {
  return `${window.location.origin}?room=${roomCode}`;
}

export function getRoomCodeFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get('room');
}

export function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = type === 'error' ? 'error' : 'success';
  notification.textContent = message;
  document.getElementById('app').prepend(notification);
  setTimeout(() => notification.remove(), 3000);
}

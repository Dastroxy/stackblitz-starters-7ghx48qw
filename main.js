import { initAuth } from './auth.js';
import { renderHome } from './home.js';

async function init() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
        <div class="container">
            <div class="loading">
                <h2>Loading...</h2>
                <div class="spinner"></div>
            </div>
        </div>
    `;
    
    try {
        console.log('Starting init...');
        await initAuth();
        console.log('Auth complete');
        renderHome();
        console.log('Home rendered');
    } catch (error) {
        console.error('Init error:', error);
        app.innerHTML = `
            <div class="container error">
                <h2>Error</h2>
                <p>${error.message}</p>
                <button onclick="location.reload()">Retry</button>
            </div>
        `;
    }
}

init();

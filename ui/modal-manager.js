export class ModalManager {
  constructor(root) {
    this.root = root;
  }

  showConsent(channelName) {
    return new Promise((resolve) => {
      const modal = document.createElement('div');
      modal.className = 'ytalp-modal';
      modal.innerHTML = `
        <div class="ytalp-card">
          <h3>Chaîne détectée : ${channelName}</h3>
          <label><input type="checkbox" id="remember"> Se souvenir de mon choix</label>
          <div class="ytalp-actions">
            <button data-action="like">👍 J'aime</button>
            <button data-action="dislike">👎 Pas pour moi</button>
            <button data-action="ignore">Ignorer</button>
          </div>
        </div>`;

      const cleanup = (action) => {
        const remember = modal.querySelector('#remember')?.checked;
        modal.remove();
        resolve({ action, remember: Boolean(remember) });
      };
      modal.addEventListener('click', (e) => {
        const action = e.target?.dataset?.action;
        if (action) cleanup(action);
      });
      this.root.appendChild(modal);
      setTimeout(() => modal.isConnected && cleanup('ignore'), 30000);
    });
  }
}

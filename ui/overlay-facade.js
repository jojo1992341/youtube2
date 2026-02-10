export class UIOverlayFacade {
  constructor() {
    this.host = document.createElement('div');
    this.host.id = 'yt-alp-overlay-host';
    this.shadow = this.host.attachShadow({ mode: 'open' });
    this.shadow.innerHTML = `
      <style>${styles}</style>
      <div id="toasts"></div>
      <div id="modal"></div>
    `;
    document.documentElement.appendChild(this.host);
  }

  toast(message, type = 'info', duration = 3500) {
    const container = this.shadow.getElementById('toasts');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), duration);
  }

  showConsent(channelName) {
    return new Promise((resolve) => {
      const modal = this.shadow.getElementById('modal');
      modal.innerHTML = `
        <div class="backdrop">
          <div class="panel">
            <h3>Chaîne détectée : ${channelName}</h3>
            <p>Que voulez-vous faire pour cette vidéo ?</p>
            <label><input id="remember" type="checkbox"/> Se souvenir de mon choix</label>
            <div class="actions">
              <button data-action="like">👍 J'aime</button>
              <button data-action="dislike">👎 Pas pour moi</button>
              <button data-action="ignore">Ignorer</button>
            </div>
          </div>
        </div>`;

      modal.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => {
          const remember = modal.querySelector('#remember').checked;
          resolve({ action: btn.dataset.action, remember });
          modal.innerHTML = '';
        });
      });

      setTimeout(() => {
        if (!modal.innerHTML) return;
        resolve({ action: 'ignore', remember: false });
        modal.innerHTML = '';
      }, 30000);
    });
  }

  showCommentPicker(comments) {
    return new Promise((resolve) => {
      const modal = this.shadow.getElementById('modal');
      modal.innerHTML = `
        <div class="backdrop"><div class="panel"><h3>💬 Suggestions IA</h3>
          <select id="pick">${comments.map((c, i) => `<option value="${i}">${c.replace(/"/g, '&quot;')}</option>`).join('')}</select>
          <textarea id="comment"></textarea>
          <input id="extra" placeholder="Consignes supplémentaires"/>
          <div class="actions">
            <button data-action="publish">Publier</button>
            <button data-action="regen">Régénérer 🔄</button>
            <button data-action="cancel">Annuler</button>
          </div>
        </div></div>`;

      const pick = modal.querySelector('#pick');
      const text = modal.querySelector('#comment');
      text.value = comments[0] || '';
      pick.addEventListener('change', () => (text.value = comments[Number(pick.value)] || ''));

      modal.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => {
          resolve({ action: btn.dataset.action, text: text.value, extraInstructions: modal.querySelector('#extra').value });
          if (btn.dataset.action !== 'regen') modal.innerHTML = '';
        });
      });
    });
  }
}

const styles = `
:host { all: initial; }
#toasts { position: fixed; top: 18px; right: 18px; z-index: 999999; display: grid; gap: 8px; font-family: Arial; }
.toast { background: #222; color: #fff; border-radius: 8px; padding: 8px 12px; font-size: 12px; }
.toast.success { background: #2e7d32; }
.toast.error { background: #c62828; }
.backdrop { position: fixed; inset: 0; display:flex; justify-content:center; align-items:center; background: rgba(0,0,0,.45); z-index:999999; font-family: Arial; }
.panel { background: #fff; color:#111; border-radius: 12px; padding: 16px; width: min(480px, 90vw); display:grid; gap: 10px; }
.actions { display: flex; gap: 8px; justify-content: flex-end; }
textarea, input, select { width: 100%; }
`;

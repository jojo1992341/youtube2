export class ModalManager {
  constructor(root) { this.root = root; this.current = null; }

  showConsent(channelName) {
    return new Promise((resolve) => {
      this.dismiss();
      const wrap = document.createElement('div');
      wrap.className = 'ytalp-modal-backdrop';
      wrap.innerHTML = `
        <div class="ytalp-modal">
          <h3>Chaîne détectée : ${channelName}</h3>
          <p>Que voulez-vous faire pour cette vidéo ?</p>
          <label><input type="checkbox" id="remember"> Se souvenir de mon choix</label>
          <div class="actions">
            <button data-action="like">👍 J'aime</button>
            <button data-action="dislike">👎 Pas pour moi</button>
            <button data-action="ignore">Ignorer</button>
          </div>
        </div>`;
      this.root.appendChild(wrap);
      this.current = wrap;
      const timer = setTimeout(() => done('ignore', false), 30000);
      const done = (action, remember) => { clearTimeout(timer); this.dismiss(); resolve({ action, remember }); };
      wrap.querySelectorAll('button').forEach((btn) => btn.addEventListener('click', () => {
        done(btn.dataset.action, wrap.querySelector('#remember').checked);
      }));
    });
  }

  showCommentPicker(comments) {
    return new Promise((resolve) => {
      this.dismiss();
      const wrap = document.createElement('div');
      wrap.className = 'ytalp-modal-backdrop';
      wrap.innerHTML = `<div class="ytalp-modal"><h3>💬 Suggestions IA</h3>
        <div class="list">${comments.map((c, i) => `<label><input name="c" type="radio" ${i===0?'checked':''} value="${encodeURIComponent(c)}"> ${c}</label>`).join('')}</div>
        <textarea id="edit"></textarea>
        <div class="actions"><button data-action="publish">Publier</button><button data-action="cancel">Annuler</button></div>
      </div>`;
      this.root.appendChild(wrap);
      this.current = wrap;
      const first = comments[0] || '';
      wrap.querySelector('#edit').value = first;
      wrap.querySelectorAll('input[name="c"]').forEach((r) => r.addEventListener('change', () => {
        wrap.querySelector('#edit').value = decodeURIComponent(r.value);
      }));
      wrap.querySelector('[data-action="publish"]').addEventListener('click', () => { this.dismiss(); resolve({ action: 'publish', text: wrap.querySelector('#edit').value }); });
      wrap.querySelector('[data-action="cancel"]').addEventListener('click', () => { this.dismiss(); resolve({ action: 'cancel' }); });
    });
  }

  dismiss() { this.current?.remove(); this.current = null; }
}

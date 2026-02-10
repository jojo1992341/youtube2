function createElement(tag, { className, text, attrs } = {}) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (typeof text === 'string') el.textContent = text;
  if (attrs) {
    Object.entries(attrs).forEach(([key, value]) => {
      if (value !== undefined && value !== null) el.setAttribute(key, String(value));
    });
  }
  return el;
}

export class UIOverlayFacade {
  constructor() {
    this.host = document.createElement('div');
    this.host.id = 'yt-alp-overlay-host';
    this.shadow = this.host.attachShadow({ mode: 'open' });

    const style = createElement('style');
    style.textContent = styles;
    this.toasts = createElement('div', { attrs: { id: 'toasts' } });
    this.modal = createElement('div', { attrs: { id: 'modal' } });

    this.shadow.append(style, this.toasts, this.modal);
    document.documentElement.appendChild(this.host);
  }

  toast(message, type = 'info', duration = 3500) {
    const el = createElement('div', { className: `toast ${type}`, text: message });
    this.toasts.appendChild(el);
    window.setTimeout(() => el.remove(), duration);
  }

  clearModal() {
    this.modal.replaceChildren();
  }

  showConsent(channelName) {
    return new Promise((resolve) => {
      this.clearModal();

      const backdrop = createElement('div', { className: 'backdrop' });
      const panel = createElement('div', { className: 'panel' });
      const title = createElement('h3', { text: `Chaîne détectée : ${channelName}` });
      const description = createElement('p', { text: 'Que voulez-vous faire pour cette vidéo ?' });

      const rememberLabel = createElement('label');
      const rememberCheckbox = createElement('input', { attrs: { id: 'remember', type: 'checkbox' } });
      rememberLabel.append(rememberCheckbox, document.createTextNode(' Se souvenir de mon choix'));

      const actions = createElement('div', { className: 'actions' });
      const makeButton = (action, label) => {
        const btn = createElement('button', { text: label, attrs: { 'data-action': action, type: 'button' } });
        btn.addEventListener('click', () => {
          resolve({ action, remember: rememberCheckbox.checked });
          this.clearModal();
        });
        return btn;
      };

      actions.append(
        makeButton('like', "👍 J'aime"),
        makeButton('dislike', '👎 Pas pour moi'),
        makeButton('ignore', 'Ignorer')
      );

      panel.append(title, description, rememberLabel, actions);
      backdrop.appendChild(panel);
      this.modal.appendChild(backdrop);

      window.setTimeout(() => {
        if (!this.modal.hasChildNodes()) return;
        resolve({ action: 'ignore', remember: false });
        this.clearModal();
      }, 30000);
    });
  }

  showCommentPicker(comments) {
    return new Promise((resolve) => {
      this.clearModal();

      const backdrop = createElement('div', { className: 'backdrop' });
      const panel = createElement('div', { className: 'panel' });
      panel.appendChild(createElement('h3', { text: '💬 Suggestions IA' }));

      const pick = createElement('select', { attrs: { id: 'pick' } });
      comments.forEach((comment, index) => {
        const option = createElement('option', { text: comment, attrs: { value: index } });
        pick.appendChild(option);
      });

      const text = createElement('textarea', { attrs: { id: 'comment' } });
      text.value = comments[0] || '';
      pick.addEventListener('change', () => {
        text.value = comments[Number(pick.value)] || '';
      });

      const extra = createElement('input', {
        attrs: { id: 'extra', placeholder: 'Consignes supplémentaires', type: 'text' }
      });

      const actions = createElement('div', { className: 'actions' });
      const makeButton = (action, label) => {
        const btn = createElement('button', { text: label, attrs: { 'data-action': action, type: 'button' } });
        btn.addEventListener('click', () => {
          resolve({ action, text: text.value, extraInstructions: extra.value });
          if (action !== 'regen') this.clearModal();
        });
        return btn;
      };

      actions.append(
        makeButton('publish', 'Publier'),
        makeButton('regen', 'Régénérer 🔄'),
        makeButton('cancel', 'Annuler')
      );

      panel.append(pick, text, extra, actions);
      backdrop.appendChild(panel);
      this.modal.appendChild(backdrop);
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

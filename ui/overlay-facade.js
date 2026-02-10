import { ToastManager } from './toast-manager.js';
import { ModalManager } from './modal-manager.js';

export class UIOverlayFacade {
  constructor() {
    const host = document.createElement('div');
    host.id = 'ytalp-overlay-host';
    document.documentElement.appendChild(host);
    this.shadow = host.attachShadow({ mode: 'open' });

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = chrome.runtime.getURL('ui/styles/overlay.css');
    this.shadow.appendChild(link);

    this.container = document.createElement('div');
    this.container.id = 'ytalp-root';
    this.shadow.appendChild(this.container);

    this.toasts = new ToastManager(this.container);
    this.modals = new ModalManager(this.container);
  }
}

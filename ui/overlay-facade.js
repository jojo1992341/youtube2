import { ToastManager } from './toast-manager.js';
import { ModalManager } from './modal-manager.js';
import { SelectorPicker } from './selector-picker.js';
import { CalibrationUI } from './calibration-ui.js';

export class UIOverlay {
  constructor() {
    const host = document.createElement('div');
    host.id = 'ytalp-overlay-host';
    host.style.position = 'fixed';
    host.style.inset = '0';
    host.style.pointerEvents = 'none';
    host.style.zIndex = '999999';
    document.documentElement.appendChild(host);
    this.shadow = host.attachShadow({ mode: 'open' });
    this.container = document.createElement('div');
    this.container.className = 'ytalp-root';
    this.container.style.pointerEvents = 'none';
    this.shadow.appendChild(this.container);

    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = chrome.runtime.getURL('ui/styles/overlay.css');
    this.shadow.appendChild(style);

    this.toastManager = new ToastManager(this.container);
    this.modalManager = new ModalManager(this.container);
    this.selectorPicker = new SelectorPicker(this.container);
    this.calibrationUI = new CalibrationUI(this.selectorPicker, this.toastManager);
  }

  showToast(...args) { return this.toastManager.show(...args); }
  showConsent(channelName) { return this.modalManager.showConsent(channelName); }
  showCommentPicker(comments) { return this.modalManager.showCommentPicker(comments); }
  async startCalibration() { return this.calibrationUI.start(); }
}

export class ToastManager {
  constructor(root) {
    this.root = root;
  }

  show(message, type = 'info', duration = 2500) {
    const toast = document.createElement('div');
    toast.className = `ytalp-toast ytalp-${type}`;
    toast.textContent = message;
    this.root.appendChild(toast);
    setTimeout(() => toast.remove(), duration);
  }
}

export class ToastManager {
  constructor(root) { this.root = root; }
  show(message, type = 'info', duration = 3500) {
    const toast = document.createElement('div');
    toast.className = `ytalp-toast ${type}`;
    toast.textContent = message;
    this.root.appendChild(toast);
    const id = setTimeout(() => toast.remove(), duration);
    return { id, element: toast };
  }
}

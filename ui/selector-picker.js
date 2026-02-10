export class SelectorPicker {
  constructor(root) { this.root = root; }

  async startPicking(instruction) {
    return new Promise((resolve) => {
      const banner = document.createElement('div');
      banner.className = 'ytalp-picker-banner';
      banner.textContent = instruction;
      this.root.appendChild(banner);
      const onClick = (event) => {
        event.preventDefault();
        event.stopPropagation();
        document.removeEventListener('click', onClick, true);
        banner.remove();
        const el = event.target;
        const selector = this.getSelectorPath(el);
        resolve({ selector, element: el });
      };
      document.addEventListener('click', onClick, true);
    });
  }

  getSelectorPath(element) {
    if (element.id && document.querySelectorAll(`#${CSS.escape(element.id)}`).length === 1) {
      return `#${CSS.escape(element.id)}`;
    }
    const parts = [];
    let current = element;
    while (current && current.nodeType === 1 && parts.length < 6) {
      const tag = current.tagName.toLowerCase();
      const cls = current.classList[0] ? `.${CSS.escape(current.classList[0])}` : '';
      const segment = `${tag}${cls}`;
      parts.unshift(segment);
      const full = parts.join(' > ');
      if (document.querySelectorAll(full).length === 1) return full;
      current = current.parentElement;
    }
    return parts.join(' > ');
  }
}

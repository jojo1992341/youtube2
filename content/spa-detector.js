export class SpaDetector {
  constructor(onVideoChange) {
    this.onVideoChange = onVideoChange;
    this.lastHref = location.href;
    this.timer = null;
    this.observer = null;
  }

  start() {
    const titleNode = document.querySelector('title');
    if (titleNode) {
      this.observer = new MutationObserver(() => this.#handlePotentialChange('title'));
      this.observer.observe(titleNode, { childList: true, subtree: true, characterData: true });
    }
    this.timer = setInterval(() => this.#handlePotentialChange('polling'), 2000);
  }

  stop() {
    this.observer?.disconnect();
    clearInterval(this.timer);
  }

  #handlePotentialChange() {
    if (location.href === this.lastHref) return;
    this.lastHref = location.href;
    if (!location.pathname.includes('/watch')) return;
    setTimeout(() => this.onVideoChange(location.href), 500);
  }
}

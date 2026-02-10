(() => {
  if (window.__YT_AUTO_LIKE_PRO_LOADED__) return;
  window.__YT_AUTO_LIKE_PRO_LOADED__ = true;

  const script = document.createElement('script');
  script.type = 'module';
  script.src = chrome.runtime.getURL('content/main.js');
  script.dataset.source = 'yt-auto-like-pro';
  (document.head || document.documentElement).appendChild(script);
})();

(() => {
  if (window.__YT_ALP_LOADED__) return;
  window.__YT_ALP_LOADED__ = true;

  const script = document.createElement('script');
  script.type = 'module';
  script.src = chrome.runtime.getURL('content/main.js');
  script.dataset.ytAlp = 'true';
  document.documentElement.appendChild(script);
})();

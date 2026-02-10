(() => {
  const id = 'yt-alp-module-loader';
  if (document.getElementById(id)) return;
  const script = document.createElement('script');
  script.id = id;
  script.type = 'module';
  script.src = chrome.runtime.getURL('content/main.js');
  (document.head || document.documentElement).appendChild(script);
})();

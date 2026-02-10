export function setupSpaDetector(onVideoChange) {
  let lastHref = window.location.href;
  let lastVideoId = new URL(window.location.href).searchParams.get('v');

  const emitIfChanged = () => {
    const href = window.location.href;
    const videoId = new URL(href).searchParams.get('v');
    if (href !== lastHref && videoId && videoId !== lastVideoId) {
      lastHref = href;
      lastVideoId = videoId;
      setTimeout(() => onVideoChange({ href, videoId }), 500);
    }
  };

  const titleEl = document.querySelector('title');
  const observer = titleEl ? new MutationObserver(emitIfChanged) : null;
  if (observer && titleEl) observer.observe(titleEl, { childList: true, subtree: true, characterData: true });

  const interval = setInterval(emitIfChanged, 2000);
  return () => {
    observer?.disconnect();
    clearInterval(interval);
  };
}

export function createSpaDetector(onChange) {
  let lastHref = window.location.href;
  let lastVideoId = new URL(lastHref).searchParams.get('v');

  const notify = () => {
    const href = window.location.href;
    const videoId = new URL(href).searchParams.get('v');
    if (!href.includes('/watch') || !videoId || videoId === lastVideoId) return;
    lastHref = href;
    lastVideoId = videoId;
    onChange({ href, videoId });
  };

  const titleEl = document.querySelector('title');
  const observer = new MutationObserver(notify);
  if (titleEl) observer.observe(titleEl, { childList: true, subtree: true, characterData: true });

  const interval = window.setInterval(notify, 2000);
  return () => {
    observer.disconnect();
    window.clearInterval(interval);
  };
}

(() => {
  if (globalThis.__YT_ALP_LOADED__) return;
  globalThis.__YT_ALP_LOADED__ = true;

  const runtime = globalThis.chrome?.runtime;
  if (!runtime?.getURL) {
    console.error('[YT-ALP] chrome.runtime indisponible dans le loader');
    return;
  }

  import(runtime.getURL('content/main.js')).catch((error) => {
    console.error('[YT-ALP] échec import content/main.js', error);
  });
})();

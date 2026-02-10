export const clampInt = (value, min, max, fallback = min) => {
  const n = Number(value);
  if (Number.isNaN(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
};

export const sanitizeDelayConfig = (config = {}) => ({
  delayBase: clampInt(config.delayBase, 0, 600, 5),
  delayVariation: clampInt(config.delayVariation, 0, 100, 20)
});

export const isYoutubeWatchUrl = (url = '') => /https?:\/\/(www\.)?youtube\.com\/watch\?/.test(url);

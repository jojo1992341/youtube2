export function clampInt(value, min, max, fallback) {
  const parsed = Number.isFinite(Number(value)) ? Math.round(Number(value)) : fallback;
  return Math.min(max, Math.max(min, parsed));
}

export function computeEffectiveDelay(base, variation) {
  if (base <= 0) return 0;
  const amplitude = (base * variation) / 100;
  const delta = (Math.random() * 2 - 1) * amplitude;
  return Math.max(0, base + delta);
}

export function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

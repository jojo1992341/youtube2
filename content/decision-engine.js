import { normalizeChannelName } from './normalizer.js';

export function decideAction({ config, channelName, sessionVideoIds = new Set(), videoId }) {
  if (!config?.enabled) return { type: 'stop', reason: 'disabled' };
  if (!videoId || sessionVideoIds.has(videoId)) return { type: 'stop', reason: 'already-processed' };

  const norm = normalizeChannelName(channelName);
  const blacklist = new Set((config.blacklist || []).map(normalizeChannelName));
  const whitelist = new Set((config.whitelist || []).map(normalizeChannelName));
  const consentMemory = Object.fromEntries(
    Object.entries(config.consentMemory || {}).map(([k, v]) => [normalizeChannelName(k), v])
  );

  if (blacklist.has(norm)) return { type: 'skip', reason: 'blacklist', normalizedChannel: norm };
  if (whitelist.has(norm)) return { type: 'auto-like', reason: 'whitelist', normalizedChannel: norm };
  if (consentMemory[norm] === 'like') return { type: 'auto-like', reason: 'consent-like', normalizedChannel: norm };
  if (consentMemory[norm] === 'dislike') return { type: 'skip', reason: 'consent-dislike', normalizedChannel: norm };
  return { type: 'consent', reason: 'unknown-channel', normalizedChannel: norm };
}

export function computeDelaySeconds(delayBase, delayVariation, rng = Math.random) {
  if (delayBase <= 0) return 0;
  const variation = (rng() * 2 - 1) * delayVariation;
  const delta = (delayBase * variation) / 100;
  return Math.max(0, delayBase + delta);
}

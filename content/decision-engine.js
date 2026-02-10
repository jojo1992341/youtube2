import { normalizeChannelName } from './normalizer.js';

export function decideAction({ enabled, channelName, config, alreadyProcessed }) {
  if (!enabled || !config?.enabled) return { type: 'stop', reason: 'disabled' };
  if (alreadyProcessed) return { type: 'stop', reason: 'duplicate' };

  const channel = normalizeChannelName(channelName);
  const blacklist = new Set((config.blacklist || []).map(normalizeChannelName));
  const whitelist = new Set((config.whitelist || []).map(normalizeChannelName));
  const memory = Object.fromEntries(Object.entries(config.consentMemory || {}).map(([k, v]) => [normalizeChannelName(k), v]));

  if (blacklist.has(channel)) return { type: 'skip', action: 'ignored', reason: 'blacklist' };
  if (whitelist.has(channel)) return { type: 'auto-like', reason: 'whitelist' };
  if (memory[channel] === 'like') return { type: 'auto-like', reason: 'memory-like' };
  if (memory[channel] === 'dislike') return { type: 'skip', action: 'ignored', reason: 'memory-dislike' };

  return { type: 'consent', reason: 'unknown-channel' };
}

export function computeDelaySeconds(base, variation) {
  if (base <= 0) return 0;
  const min = base - (base * variation) / 100;
  const max = base + (base * variation) / 100;
  return Math.max(0, Math.round(min + Math.random() * (max - min)));
}

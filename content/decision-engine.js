import { normalizeChannelName } from '../shared/normalizer.js';

export function evaluateDecision(config, rawChannelName) {
  const channel = normalizeChannelName(rawChannelName);
  const whitelist = new Set((config.whitelist || []).map(normalizeChannelName));
  const blacklist = new Set((config.blacklist || []).map(normalizeChannelName));
  const consent = Object.fromEntries(Object.entries(config.consentMemory || {}).map(([k, v]) => [normalizeChannelName(k), v]));

  if (blacklist.has(channel)) return { decision: 'ignored', normalizedChannel: channel };
  if (whitelist.has(channel)) return { decision: 'auto-like', normalizedChannel: channel };
  if (consent[channel] === 'like') return { decision: 'manual-like', normalizedChannel: channel };
  if (consent[channel] === 'dislike') return { decision: 'ignored', normalizedChannel: channel };

  return { decision: 'ask', normalizedChannel: channel };
}

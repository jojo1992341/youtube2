import {
  DEFAULT_AI_CONFIG,
  DEFAULT_CONFIG,
  DEFAULT_INTERNAL,
  DEFAULT_SELECTORS,
  DEFAULT_STATS,
  MAX_HISTORY
} from '../shared/constants.js';
import { normalizeChannelName } from '../shared/normalizer.js';
import { safeArray } from '../shared/validators.js';

const defaultState = {
  config: DEFAULT_CONFIG,
  aiConfig: DEFAULT_AI_CONFIG,
  customSelectors: DEFAULT_SELECTORS,
  stats: DEFAULT_STATS,
  history: [],
  internal: DEFAULT_INTERNAL
};

function dedupeChannels(items = []) {
  const map = new Map();
  items.forEach((item) => {
    const normalized = normalizeChannelName(item);
    if (normalized) map.set(normalized, normalized);
  });
  return [...map.values()];
}

export async function getState() {
  const raw = await chrome.storage.local.get(Object.keys(defaultState));
  return {
    config: { ...DEFAULT_CONFIG, ...raw.config },
    aiConfig: { ...DEFAULT_AI_CONFIG, ...raw.aiConfig },
    customSelectors: { ...DEFAULT_SELECTORS, ...raw.customSelectors },
    stats: { ...DEFAULT_STATS, ...raw.stats },
    history: safeArray(raw.history),
    internal: { ...DEFAULT_INTERNAL, ...raw.internal }
  };
}

export async function patchState(patch) {
  await chrome.storage.local.set(patch);
  return getState();
}

export async function updateStats({ action, videoData }) {
  const state = await getState();
  const stats = { ...state.stats };

  if (action === 'auto-like') {
    stats.totalLikes += 1;
    stats.autoLikes += 1;
  }
  if (action === 'manual-like') {
    stats.totalLikes += 1;
    stats.manualLikes += 1;
  }
  if (action === 'ignored' || action === 'dislike') stats.ignored += 1;
  if (videoData?.commented) stats.commentsPosted += 1;

  const incoming = {
    ...videoData,
    action,
    commented: Boolean(videoData?.commented),
    timestamp: new Date().toISOString()
  };

  const history = [incoming, ...state.history.filter((h) => h.videoId !== incoming.videoId)].slice(0, MAX_HISTORY);

  await chrome.storage.local.set({ stats, history });
  return { stats, history };
}

export async function resetStats() {
  await chrome.storage.local.set({ stats: { ...DEFAULT_STATS, lastReset: new Date().toISOString() }, history: [] });
  return getState();
}

export async function saveConfig(config) {
  const merged = {
    ...DEFAULT_CONFIG,
    ...config,
    whitelist: dedupeChannels(config.whitelist),
    blacklist: dedupeChannels(config.blacklist)
  };
  await chrome.storage.local.set({ config: merged });
  return merged;
}

export async function saveAiConfig(aiConfig) {
  const merged = { ...DEFAULT_AI_CONFIG, ...aiConfig };
  await chrome.storage.local.set({ aiConfig: merged });
  return merged;
}

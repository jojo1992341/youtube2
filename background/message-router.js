import { DEFAULT_AI_CONFIG, DEFAULT_CONFIG, DEFAULT_STATS } from '../shared/constants.js';
import { clampInt, sanitizeDelayConfig } from '../shared/validators.js';
import { MESSAGE_TYPES } from '../shared/message-types.js';
import { storageService } from './storage-service.js';
import { fetchModels, generateComments } from './ai-service.js';

const normalize = (name = '') => name
  .replace(/[\u200B\u200C\u200D\uFEFF\u00A0]/g, ' ')
  .trim()
  .normalize('NFC')
  .toLowerCase()
  .replace(/\s+/g, ' ');

const mergeUnique = (a = [], b = []) => {
  const seen = new Set();
  return [...a, ...b].filter((v) => {
    const key = normalize(v);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export async function handleMessage(message) {
  switch (message.type) {
    case MESSAGE_TYPES.GET_CONFIG: {
      const [config, aiConfig, customSelectors] = await Promise.all([
        storageService.get('config'),
        storageService.get('aiConfig'),
        storageService.get('customSelectors')
      ]);
      return { config, aiConfig, customSelectors };
    }
    case MESSAGE_TYPES.SAVE_CONFIG: {
      const next = {
        ...DEFAULT_CONFIG,
        ...message.payload.config,
        ...sanitizeDelayConfig(message.payload.config)
      };
      await storageService.set('config', next);
      return { success: true };
    }
    case MESSAGE_TYPES.SAVE_AI_CONFIG: {
      await storageService.set('aiConfig', { ...DEFAULT_AI_CONFIG, ...message.payload.aiConfig });
      return { success: true };
    }
    case MESSAGE_TYPES.GET_STATS: {
      const [stats, history] = await Promise.all([storageService.get('stats'), storageService.get('history')]);
      return { stats, history };
    }
    case MESSAGE_TYPES.UPDATE_STATS: {
      const { action, videoData } = message.payload;
      await storageService.update('stats', (s) => {
        const next = { ...DEFAULT_STATS, ...s };
        if (action === 'auto-like') { next.totalLikes += 1; next.autoLikes += 1; }
        if (action === 'manual-like') { next.totalLikes += 1; next.manualLikes += 1; }
        if (action === 'ignored' || action === 'dislike') next.ignored += 1;
        if (action === 'comment-posted') next.commentsPosted += 1;
        return next;
      });
      await storageService.update('history', (h = []) => {
        if (!videoData?.videoId) return h;
        const filtered = h.filter((x) => x.videoId !== videoData.videoId);
        filtered.unshift({ ...videoData, action, timestamp: new Date().toISOString() });
        return filtered.slice(0, 50);
      });
      return { success: true };
    }
    case MESSAGE_TYPES.RESET_STATS:
      await storageService.set('stats', { ...DEFAULT_STATS, lastReset: new Date().toISOString() });
      await storageService.set('history', []);
      return { success: true };
    case MESSAGE_TYPES.SAVE_SELECTORS:
      await storageService.set('customSelectors', message.payload.customSelectors);
      await storageService.update('internal', (i) => ({ ...i, calibrationComplete: true }));
      return { success: true };
    case MESSAGE_TYPES.FETCH_MODELS: {
      const aiConfig = await storageService.get('aiConfig');
      const key = message.payload.provider === 'openrouter' ? aiConfig.openrouterApiKey : aiConfig.groqApiKey;
      const models = await fetchModels(message.payload.provider, key);
      return { models };
    }
    case MESSAGE_TYPES.GENERATE_COMMENTS: {
      const aiConfig = await storageService.get('aiConfig');
      if (!aiConfig.enabled) throw new Error('IA désactivée');
      if (!aiConfig.selectedModel) throw new Error('Modèle non sélectionné');
      const comments = await generateComments(aiConfig, message.payload);
      return { comments };
    }
    case MESSAGE_TYPES.EXPORT_CONFIG: {
      const data = await chrome.storage.local.get(null);
      if (!message.payload.options.includeApiKeys && data.aiConfig) {
        data.aiConfig.openrouterApiKey = '';
        data.aiConfig.groqApiKey = '';
      }
      return {
        json: JSON.stringify({
          exportVersion: '5.0',
          exportDate: new Date().toISOString(),
          extensionVersion: '5.0.0',
          ...data
        }, null, 2)
      };
    }
    case MESSAGE_TYPES.IMPORT_CONFIG: {
      const incoming = JSON.parse(message.payload.json);
      const current = await chrome.storage.local.get(null);
      const merged = {
        ...current,
        config: {
          ...current.config,
          ...incoming.config,
          delayBase: clampInt(incoming?.config?.delayBase ?? current?.config?.delayBase, 0, 600, 5),
          delayVariation: clampInt(incoming?.config?.delayVariation ?? current?.config?.delayVariation, 0, 100, 20),
          whitelist: mergeUnique(current?.config?.whitelist, incoming?.config?.whitelist),
          blacklist: mergeUnique(current?.config?.blacklist, incoming?.config?.blacklist),
          consentMemory: { ...(current?.config?.consentMemory || {}), ...(incoming?.config?.consentMemory || {}) }
        },
        customSelectors: { ...current.customSelectors, ...incoming.customSelectors },
        history: [...(incoming.history || []), ...(current.history || [])]
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
          .filter((e, i, arr) => arr.findIndex((x) => x.videoId === e.videoId) === i)
          .slice(0, 50)
      };
      await chrome.storage.local.set(merged);
      return { success: true, summary: { whitelist: merged.config.whitelist.length, blacklist: merged.config.blacklist.length } };
    }
    default:
      return { ok: false };
  }
}

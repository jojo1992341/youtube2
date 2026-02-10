import { MESSAGE_TYPES } from '../shared/message-types.js';
import { validateDelayConfig } from '../shared/validators.js';
import { DEFAULT_AI_CONFIG, DEFAULT_CONFIG, DEFAULT_STATS } from '../shared/constants.js';
import { fetchModels, generateComments } from './ai-service.js';

export function createMessageRouter(storage) {
  return async function handleMessage(message) {
    switch (message.type) {
      case MESSAGE_TYPES.GET_CONFIG: {
        const config = await storage.get('config');
        const aiConfig = await storage.get('aiConfig');
        const customSelectors = await storage.get('customSelectors');
        return { config: { ...DEFAULT_CONFIG, ...config }, aiConfig: { ...DEFAULT_AI_CONFIG, ...aiConfig }, customSelectors };
      }
      case MESSAGE_TYPES.SAVE_CONFIG:
        await storage.set('config', validateDelayConfig(message.payload.config));
        return { success: true };
      case MESSAGE_TYPES.SAVE_AI_CONFIG:
        await storage.set('aiConfig', { ...DEFAULT_AI_CONFIG, ...message.payload.aiConfig });
        return { success: true };
      case MESSAGE_TYPES.FETCH_MODELS: {
        const aiConfig = await storage.get('aiConfig');
        const models = await fetchModels(aiConfig, message.payload.provider);
        return { models };
      }
      case MESSAGE_TYPES.GENERATE_COMMENTS: {
        const aiConfig = await storage.get('aiConfig');
        const comments = await generateComments(aiConfig, message.payload, message.payload.extraInstruction || '');
        return { comments };
      }
      case MESSAGE_TYPES.GET_STATS:
        return { stats: await storage.get('stats') || DEFAULT_STATS, history: await storage.get('history') || [] };
      case MESSAGE_TYPES.UPDATE_STATS:
        return { success: true, stats: await updateStats(storage, message.payload) };
      case MESSAGE_TYPES.RESET_STATS:
        await storage.set('stats', { ...DEFAULT_STATS, lastReset: new Date().toISOString() });
        await storage.set('history', []);
        return { success: true };
      case MESSAGE_TYPES.SAVE_SELECTORS:
        await storage.set('customSelectors', message.payload.customSelectors);
        await storage.update('internal', (x) => ({ ...x, calibrationComplete: true }));
        return { success: true };
      case MESSAGE_TYPES.EXPORT_CONFIG:
        return { json: await buildExport(storage, message.payload.options || {}) };
      case MESSAGE_TYPES.IMPORT_CONFIG:
        return { summary: await importConfig(storage, message.payload.json) };
      default:
        return { error: 'Message inconnu' };
    }
  };
}

async function updateStats(storage, payload) {
  const stats = await storage.update('stats', (prev = DEFAULT_STATS) => {
    const next = { ...DEFAULT_STATS, ...prev };
    if (payload.action === 'auto-like') { next.totalLikes++; next.autoLikes++; }
    if (payload.action === 'manual-like') { next.totalLikes++; next.manualLikes++; }
    if (payload.action === 'ignored' || payload.action === 'dislike') next.ignored++;
    if (payload.commented) next.commentsPosted++;
    return next;
  });

  await storage.update('history', (history = []) => {
    const filtered = history.filter((h) => h.videoId !== payload.videoData.videoId);
    const entry = {
      videoId: payload.videoData.videoId,
      videoTitle: (payload.videoData.videoTitle || '').slice(0, 80),
      channelName: payload.videoData.channelName,
      action: payload.action,
      commented: Boolean(payload.commented),
      timestamp: new Date().toISOString()
    };
    return [entry, ...filtered].slice(0, 50);
  });

  return stats;
}

async function buildExport(storage, options) {
  const data = {
    exportVersion: '5.0',
    exportDate: new Date().toISOString(),
    extensionVersion: '5.0.0',
    config: await storage.get('config'),
    aiConfig: { ...(await storage.get('aiConfig')) },
    stats: options.includeStats === false ? undefined : await storage.get('stats'),
    customSelectors: options.includeSelectors === false ? undefined : await storage.get('customSelectors'),
    history: options.includeHistory === false ? undefined : await storage.get('history')
  };
  if (!options.includeApiKeys) {
    data.aiConfig.openrouterApiKey = '';
    data.aiConfig.groqApiKey = '';
  }
  return JSON.stringify(data, null, 2);
}

async function importConfig(storage, jsonString) {
  const parsed = JSON.parse(jsonString);
  const current = await storage.get('config');
  const imported = parsed.config || {};
  const whitelist = Array.from(new Set([...(current.whitelist || []), ...(imported.whitelist || [])]));
  const blacklist = Array.from(new Set([...(current.blacklist || []), ...(imported.blacklist || [])]));
  await storage.set('config', { ...current, ...imported, whitelist, blacklist });
  if (parsed.aiConfig) await storage.set('aiConfig', { ...(await storage.get('aiConfig')), ...parsed.aiConfig });
  if (parsed.customSelectors) await storage.set('customSelectors', parsed.customSelectors);
  if (parsed.history) await storage.set('history', parsed.history.slice(0, 50));
  return { addedWhitelist: whitelist.length - (current.whitelist || []).length, addedBlacklist: blacklist.length - (current.blacklist || []).length };
}

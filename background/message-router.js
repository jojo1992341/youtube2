import { MESSAGE_TYPES } from '../shared/message-types.js';
import { fetchGroqModels } from './groq-service.js';
import { fetchOpenRouterModels } from './openrouter-service.js';
import { generateComments } from './ai-service.js';
import { getState, patchState, resetStats, saveAiConfig, saveConfig, updateStats } from './storage-service.js';

export function setupMessageRouter() {
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    handle(message)
      .then((data) => sendResponse({ success: true, ...data }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  });
}

async function handle(message) {
  const { type, payload } = message || {};
  const state = await getState();

  switch (type) {
    case MESSAGE_TYPES.GET_CONFIG:
      return { config: state.config, aiConfig: state.aiConfig, customSelectors: state.customSelectors };
    case MESSAGE_TYPES.SAVE_CONFIG:
      return { config: await saveConfig(payload.config) };
    case MESSAGE_TYPES.SAVE_AI_CONFIG:
      return { aiConfig: await saveAiConfig(payload.aiConfig) };
    case MESSAGE_TYPES.GET_STATS:
      return { stats: state.stats, history: state.history };
    case MESSAGE_TYPES.UPDATE_STATS:
      return await updateStats(payload);
    case MESSAGE_TYPES.RESET_STATS:
      return await resetStats();
    case MESSAGE_TYPES.SAVE_SELECTORS:
      return await patchState({ customSelectors: payload.customSelectors, internal: { ...state.internal, calibrationComplete: true } });
    case MESSAGE_TYPES.FETCH_MODELS: {
      const provider = payload.provider;
      const key = provider === 'groq' ? state.aiConfig.groqApiKey : state.aiConfig.openrouterApiKey;
      if (!key) throw new Error('Clé API manquante');
      const models = provider === 'groq' ? await fetchGroqModels(key) : await fetchOpenRouterModels(key);
      return { models };
    }
    case MESSAGE_TYPES.GENERATE_COMMENTS: {
      const comments = await generateComments(state.aiConfig, payload, payload.extraInstructions || '');
      return { comments };
    }
    case MESSAGE_TYPES.EXPORT_CONFIG:
      return { json: JSON.stringify({
        exportVersion: '5.0',
        exportDate: new Date().toISOString(),
        extensionVersion: state.internal.extensionVersion,
        config: state.config,
        aiConfig: payload?.includeApiKeys ? state.aiConfig : { ...state.aiConfig, openrouterApiKey: '', groqApiKey: '' },
        stats: payload?.includeStats ? state.stats : undefined,
        customSelectors: payload?.includeSelectors ? state.customSelectors : undefined,
        history: payload?.includeHistory ? state.history : undefined
      }, null, 2) };
    case MESSAGE_TYPES.IMPORT_CONFIG: {
      const imported = JSON.parse(payload.json);
      await patchState({
        config: { ...state.config, ...(imported.config || {}) },
        aiConfig: { ...state.aiConfig, ...(imported.aiConfig || {}) },
        stats: imported.stats || state.stats,
        customSelectors: { ...state.customSelectors, ...(imported.customSelectors || {}) },
        history: (imported.history || state.history).slice(0, 50)
      });
      return { summary: 'Import réussi' };
    }
    default:
      throw new Error(`Message inconnu: ${type}`);
  }
}

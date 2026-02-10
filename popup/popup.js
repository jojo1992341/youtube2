import { MESSAGE_TYPES } from '../shared/message-types.js';
import { clampInt } from '../shared/validators.js';

const $ = (id) => document.getElementById(id);

async function send(type, payload = {}) {
  return chrome.runtime.sendMessage({ type, payload });
}

function setStatus(text, isError = false) {
  const el = $('status');
  el.style.color = isError ? '#ffb4b4' : '#9de2a3';
  el.textContent = text;
}

async function loadConfig() {
  const res = await send(MESSAGE_TYPES.GET_CONFIG);
  const { config, aiConfig } = res;

  $('enabled').checked = Boolean(config.enabled);
  $('delayBase').value = config.delayBase;
  $('delayVariation').value = config.delayVariation;
  $('whitelist').value = (config.whitelist || []).join(', ');
  $('blacklist').value = (config.blacklist || []).join(', ');

  $('aiEnabled').checked = Boolean(aiConfig.enabled);
  $('provider').value = aiConfig.provider || 'openrouter';
  $('openrouterApiKey').value = aiConfig.openrouterApiKey || '';
  $('groqApiKey').value = aiConfig.groqApiKey || '';
  $('customPrompt').value = aiConfig.customPrompt || '';

  await refreshModels(aiConfig.selectedModel);
  await loadStats();
}

async function refreshModels(selected = '') {
  const provider = $('provider').value;
  const res = await send(MESSAGE_TYPES.FETCH_MODELS, { provider });
  const select = $('model');
  select.innerHTML = '';

  if (!res.success) {
    setStatus(res.error, true);
    return;
  }

  res.models.forEach((m) => {
    const opt = document.createElement('option');
    opt.value = m.id;
    opt.textContent = m.name;
    select.appendChild(opt);
  });
  select.value = selected || (res.models[0]?.id || '');
}

async function loadStats() {
  const res = await send(MESSAGE_TYPES.GET_STATS);
  $('stats').textContent = JSON.stringify({ stats: res.stats, history: res.history.slice(0, 8) }, null, 2);
}

$('saveConfig').addEventListener('click', async () => {
  const config = {
    enabled: $('enabled').checked,
    delayBase: clampInt($('delayBase').value, 0, 600, 5),
    delayVariation: clampInt($('delayVariation').value, 0, 100, 20),
    whitelist: $('whitelist').value.split(',').map((s) => s.trim()).filter(Boolean),
    blacklist: $('blacklist').value.split(',').map((s) => s.trim()).filter(Boolean)
  };
  const res = await send(MESSAGE_TYPES.SAVE_CONFIG, { config });
  setStatus(res.success ? 'Configuration sauvegardée.' : res.error, !res.success);
});

$('saveAiConfig').addEventListener('click', async () => {
  const aiConfig = {
    enabled: $('aiEnabled').checked,
    provider: $('provider').value,
    openrouterApiKey: $('openrouterApiKey').value.trim(),
    groqApiKey: $('groqApiKey').value.trim(),
    selectedModel: $('model').value,
    customPrompt: $('customPrompt').value.trim()
  };
  const res = await send(MESSAGE_TYPES.SAVE_AI_CONFIG, { aiConfig });
  setStatus(res.success ? 'Configuration IA sauvegardée.' : res.error, !res.success);
});

$('refreshModels').addEventListener('click', () => refreshModels());
$('provider').addEventListener('change', () => refreshModels());

$('resetStats').addEventListener('click', async () => {
  if (!confirm('Êtes-vous sûr ?')) return;
  const res = await send(MESSAGE_TYPES.RESET_STATS);
  setStatus(res.success ? 'Stats réinitialisées.' : res.error, !res.success);
  await loadStats();
});

$('runDiagnostic').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url?.includes('youtube.com/watch')) {
    $('diagnostic').textContent = 'Ouvrez une vidéo YouTube.';
    return;
  }

  const res = await chrome.tabs.sendMessage(tab.id, { type: MESSAGE_TYPES.RUN_DIAGNOSTIC });
  $('diagnostic').textContent = JSON.stringify(res, null, 2);
});

$('exportConfig').addEventListener('click', async () => {
  const res = await send(MESSAGE_TYPES.EXPORT_CONFIG, {
    includeStats: true,
    includeHistory: true,
    includeSelectors: true,
    includeApiKeys: false
  });

  if (!res.success) {
    setStatus(res.error, true);
    return;
  }

  const blob = new Blob([res.json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `yt-autolike-pro-config-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  setStatus('Export effectué.');
});

$('importFile').addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const text = await file.text();
  const res = await send(MESSAGE_TYPES.IMPORT_CONFIG, { json: text });
  setStatus(res.success ? res.summary : res.error, !res.success);
  await loadConfig();
});

loadConfig().catch((e) => setStatus(e.message, true));

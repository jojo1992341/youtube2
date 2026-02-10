import { MESSAGE_TYPES } from '../shared/message-types.js';
import { clampInt } from '../shared/validators.js';
import { renderDonut } from './components/donut-chart.js';

const $ = (id) => document.getElementById(id);
const status = $('status');

init();

async function init() {
  const { config, aiConfig } = await send({ type: MESSAGE_TYPES.GET_CONFIG });
  $('enabled').checked = config.enabled;
  $('delayBase').value = config.delayBase;
  $('delayVariation').value = config.delayVariation;
  $('aiEnabled').checked = aiConfig.enabled;
  $('provider').value = aiConfig.provider;
  $('apiKey').value = aiConfig.provider === 'openrouter' ? aiConfig.openrouterApiKey : aiConfig.groqApiKey;
  $('customPrompt').value = aiConfig.customPrompt || '';
  await loadModels(aiConfig.provider);
  if (aiConfig.selectedModel) $('model').value = aiConfig.selectedModel;
  await loadStats();
}

$('saveConfig').onclick = async () => {
  const config = {
    enabled: $('enabled').checked,
    delayBase: clampInt($('delayBase').value, 0, 600, 5),
    delayVariation: clampInt($('delayVariation').value, 0, 100, 20)
  };
  await send({ type: MESSAGE_TYPES.SAVE_CONFIG, payload: { config } });
  show('Configuration sauvegardée ✓');
};

$('provider').onchange = async () => {
  await loadModels($('provider').value);
};
$('refreshModels').onclick = () => loadModels($('provider').value);

$('toggleApiKey').onclick = () => {
  $('apiKey').type = $('apiKey').type === 'password' ? 'text' : 'password';
};

$('saveAiConfig').onclick = async () => {
  const provider = $('provider').value;
  const aiConfig = {
    enabled: $('aiEnabled').checked,
    provider,
    selectedModel: $('model').value,
    customPrompt: $('customPrompt').value,
    openrouterApiKey: provider === 'openrouter' ? $('apiKey').value : '',
    groqApiKey: provider === 'groq' ? $('apiKey').value : ''
  };
  await send({ type: MESSAGE_TYPES.SAVE_AI_CONFIG, payload: { aiConfig } });
  show('Configuration IA sauvegardée ✓');
};

$('resetStats').onclick = async () => {
  if (!confirm('Êtes-vous sûr ?')) return;
  await send({ type: MESSAGE_TYPES.RESET_STATS });
  await loadStats();
  show('Stats réinitialisées');
};

$('runDiagnostic').onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url?.includes('youtube.com/watch')) {
    show('Ouvrez une vidéo YouTube', true);
    return;
  }
  const res = await chrome.tabs.sendMessage(tab.id, { type: MESSAGE_TYPES.RUN_DIAGNOSTIC });
  $('diagResults').innerHTML = res.results.map((r) => `<li>${r.found ? '✅' : '❌'} ${r.name}</li>`).join('');
  show(res.allOk ? 'Tous les éléments détectés ✓' : 'Diagnostic terminé');
};

$('startCalibration').onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url?.includes('youtube.com/watch')) return show('Ouvrez une vidéo YouTube', true);
  await chrome.tabs.sendMessage(tab.id, { type: MESSAGE_TYPES.START_CALIBRATION });
  show('Calibration lancée');
};

$('exportConfig').onclick = async () => {
  const { json } = await send({ type: MESSAGE_TYPES.EXPORT_CONFIG, payload: { options: {} } });
  const blob = new Blob([json], { type: 'application/json' });
  const a = document.createElement('a');
  const date = new Date().toISOString().slice(0, 10);
  a.href = URL.createObjectURL(blob);
  a.download = `yt-autolike-pro-config-${date}.json`;
  a.click();
  show('Export terminé');
};

$('importFile').onchange = async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const json = await file.text();
    const { summary } = await send({ type: MESSAGE_TYPES.IMPORT_CONFIG, payload: { json } });
    show(`Import réussi (+${summary.addedWhitelist} whitelist, +${summary.addedBlacklist} blacklist)`);
    await init();
  } catch {
    show('Fichier JSON invalide', true);
  }
};

async function loadStats() {
  const { stats, history } = await send({ type: MESSAGE_TYPES.GET_STATS });
  renderDonut($('donut'), stats);
  $('stats').innerHTML = `
    <div>Total likes: ${stats.totalLikes}</div>
    <div>Auto: ${stats.autoLikes}</div>
    <div>Manuel: ${stats.manualLikes}</div>
    <div>Ignorés: ${stats.ignored}</div>
    <div>Commentés: ${stats.commentsPosted}</div>`;
  $('history').innerHTML = (history || []).map((h) => `<li>${icon(h.action)} ${h.videoTitle} · ${h.channelName}${h.commented ? ' · 💬' : ''}</li>`).join('');
}

function icon(action) {
  if (action === 'auto-like') return '🟢';
  if (action === 'manual-like') return '🔵';
  if (action === 'ignored') return '🟡';
  return '🔴';
}

async function loadModels(provider) {
  try {
    const { models } = await send({ type: MESSAGE_TYPES.FETCH_MODELS, payload: { provider } });
    $('model').innerHTML = (models || []).map((m) => `<option value="${m.id}">${m.name}</option>`).join('');
  } catch {
    show('Impossible de charger les modèles (clé invalide ?)', true);
  }
}

async function send(message) {
  const response = await chrome.runtime.sendMessage(message);
  if (response?.error) throw new Error(response.error);
  return response;
}

function show(msg, error = false) {
  status.textContent = msg;
  status.style.color = error ? '#c62828' : '#0b57d0';
}

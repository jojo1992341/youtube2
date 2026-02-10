import { MESSAGE_TYPES } from '../shared/message-types.js';
import { clampInt } from '../shared/validators.js';

const $ = (id) => document.getElementById(id);

function drawDonut(stats) {
  const canvas = $('donut');
  const ctx = canvas.getContext('2d');
  const parts = [
    ['#4CAF50', stats.autoLikes],
    ['#2196F3', stats.manualLikes],
    ['#FF9800', stats.ignored]
  ];
  const total = parts.reduce((a, [,v]) => a + v, 0) || 1;
  let angle = -Math.PI / 2;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  parts.forEach(([color, value]) => {
    const next = angle + (Math.PI * 2 * value) / total;
    ctx.beginPath(); ctx.moveTo(65, 65); ctx.arc(65, 65, 55, angle, next); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
    angle = next;
  });
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc(65, 65, 28, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
}

async function getCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function load() {
  const config = await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.GET_CONFIG });
  $('enabled').checked = config.config.enabled;
  $('delayBase').value = config.config.delayBase;
  $('delayVariation').value = config.config.delayVariation;
  $('aiEnabled').checked = config.aiConfig.enabled;
  $('provider').value = config.aiConfig.provider;
  $('apiKey').value = config.aiConfig.provider === 'openrouter' ? config.aiConfig.openrouterApiKey : config.aiConfig.groqApiKey;

  const statsRes = await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.GET_STATS });
  const s = statsRes.stats;
  $('statsText').textContent = `Likes: ${s.totalLikes} (auto ${s.autoLikes}/manuel ${s.manualLikes}) · ignorés ${s.ignored} · commentés ${s.commentsPosted}`;
  drawDonut(s);
  $('history').innerHTML = (statsRes.history || []).slice(0, 10).map((h) => `<li>${h.channelName} · ${h.action} ${h.commented ? '💬' : ''}</li>`).join('');
}

$('saveConfig').addEventListener('click', async () => {
  const current = await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.GET_CONFIG });
  current.config.enabled = $('enabled').checked;
  current.config.delayBase = clampInt($('delayBase').value, 0, 600, 5);
  current.config.delayVariation = clampInt($('delayVariation').value, 0, 100, 20);
  await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.SAVE_CONFIG, payload: { config: current.config } });
  alert('Configuration sauvegardée');
});

$('fetchModels').addEventListener('click', async () => {
  const res = await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.FETCH_MODELS, payload: { provider: $('provider').value } });
  $('model').innerHTML = (res.models || []).map((m) => `<option value="${m.id}">${m.name}</option>`).join('');
});

$('saveAi').addEventListener('click', async () => {
  const current = await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.GET_CONFIG });
  const ai = current.aiConfig;
  ai.enabled = $('aiEnabled').checked;
  ai.provider = $('provider').value;
  ai.selectedModel = $('model').value;
  if (ai.provider === 'openrouter') ai.openrouterApiKey = $('apiKey').value;
  else ai.groqApiKey = $('apiKey').value;
  await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.SAVE_AI_CONFIG, payload: { aiConfig: ai } });
  alert('Configuration IA sauvegardée');
});

$('resetStats').addEventListener('click', async () => {
  if (!confirm('Êtes-vous sûr ?')) return;
  await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.RESET_STATS });
  await load();
});

$('runDiagnostic').addEventListener('click', async () => {
  const tab = await getCurrentTab();
  if (!tab?.id || !/youtube\.com\/watch/.test(tab.url || '')) {
    $('diagnostic').textContent = 'Ouvrez une vidéo YouTube';
    return;
  }
  const res = await chrome.tabs.sendMessage(tab.id, { type: MESSAGE_TYPES.RUN_DIAGNOSTIC });
  $('diagnostic').textContent = JSON.stringify(res, null, 2);
});

$('startCalibration').addEventListener('click', async () => {
  const tab = await getCurrentTab();
  if (tab?.id) await chrome.tabs.sendMessage(tab.id, { type: MESSAGE_TYPES.START_CALIBRATION });
});

$('exportConfig').addEventListener('click', async () => {
  const res = await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.EXPORT_CONFIG, payload: { options: { includeApiKeys: false } } });
  const blob = new Blob([res.json], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `yt-autolike-pro-config-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
});

$('importConfig').addEventListener('click', async () => {
  const file = $('importFile').files[0];
  if (!file) return;
  const txt = await file.text();
  await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.IMPORT_CONFIG, payload: { json: txt } });
  await load();
  alert('Import terminé');
});

load();

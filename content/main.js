import { MESSAGE_TYPES } from '../shared/message-types.js';
import { decideAction, computeDelaySeconds } from './decision-engine.js';
import { extractChannelName, extractVideoData } from './channel-extractor.js';
import { likeVideo, dislikeVideo, publishComment, runDiagnostic } from './youtube-actions.js';
import { setupSpaDetector } from './spa-detector.js';
import { UIOverlay } from '../ui/overlay-facade.js';
import { normalizeChannelName } from './normalizer.js';

const ui = new UIOverlay();
const processed = new Set();
let processing = false;

async function getConfig() {
  const res = await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.GET_CONFIG });
  if (!res.success) throw new Error(res.error);
  return res;
}

async function updateStats(action, videoData) {
  await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.UPDATE_STATS, payload: { action, videoData } });
}

async function postLikeAiFlow(videoData, channelName, customSelectors, aiConfig) {
  if (!aiConfig?.enabled) return;
  const ai = await chrome.runtime.sendMessage({
    type: MESSAGE_TYPES.GENERATE_COMMENTS,
    payload: { ...videoData, channelName }
  });
  if (!ai.success) return ui.showToast(`IA: ${ai.error}`, 'error');
  const pick = await ui.showCommentPicker(ai.comments || []);
  if (pick.action !== 'publish') return;
  const posted = await publishComment(pick.text, customSelectors);
  if (posted.success) {
    await updateStats('comment-posted', videoData);
    ui.showToast('Commentaire publié ✓', 'success');
  } else {
    ui.showToast(`Échec publication commentaire: ${posted.error}`, 'error');
  }
}

async function processVideo() {
  if (processing) return;
  processing = true;
  try {
    const { config, aiConfig, customSelectors } = await getConfig();
    const channelName = extractChannelName(customSelectors);
    const videoData = extractVideoData();
    const key = videoData.videoId;
    const decision = decideAction({ enabled: true, channelName, config, alreadyProcessed: processed.has(key) });

    if (decision.type === 'stop') return;
    if (decision.type === 'skip') {
      processed.add(key);
      await updateStats('ignored', { ...videoData, channelName, commented: false });
      return;
    }

    if (decision.type === 'consent') {
      const userChoice = await ui.showConsent(channelName);
      if (userChoice.action === 'ignore') {
        await updateStats('ignored', { ...videoData, channelName, commented: false });
        return;
      }
      if (userChoice.action === 'dislike') {
        dislikeVideo(customSelectors);
        await updateStats('dislike', { ...videoData, channelName, commented: false });
      } else {
        const ok = likeVideo(customSelectors);
        if (ok) {
          await updateStats('manual-like', { ...videoData, channelName, commented: false });
          await postLikeAiFlow(videoData, channelName, customSelectors, aiConfig);
        }
      }
      if (userChoice.remember) {
        const normalized = normalizeChannelName(channelName);
        if (userChoice.action === 'like') config.whitelist = [...new Set([...(config.whitelist || []), normalized])];
        if (userChoice.action === 'dislike') config.blacklist = [...new Set([...(config.blacklist || []), normalized])];
        await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.SAVE_CONFIG, payload: { config } });
      }
      processed.add(key);
      return;
    }

    if (decision.type === 'auto-like') {
      const delay = computeDelaySeconds(config.delayBase, config.delayVariation);
      ui.showToast(`Like dans ${delay} seconde(s)...`, 'info');
      await new Promise((r) => setTimeout(r, delay * 1000));
      const liked = likeVideo(customSelectors);
      if (liked) {
        processed.add(key);
        await updateStats('auto-like', { ...videoData, channelName, commented: false });
        await postLikeAiFlow(videoData, channelName, customSelectors, aiConfig);
      }
    }
  } finally {
    processing = false;
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === MESSAGE_TYPES.RUN_DIAGNOSTIC) {
    getConfig().then(({ customSelectors }) => sendResponse(runDiagnostic(customSelectors)));
    return true;
  }
  if (message.type === MESSAGE_TYPES.START_CALIBRATION) {
    ui.startCalibration().then(async (selectors) => {
      await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.SAVE_SELECTORS, payload: { customSelectors: selectors } });
      ui.showToast('Calibration sauvegardée ✓', 'success');
      sendResponse({ success: true, customSelectors: selectors });
    });
    return true;
  }
  return false;
});

if (window.location.pathname === '/watch') processVideo();
setupSpaDetector(() => {
  if (window.location.pathname === '/watch') processVideo();
});

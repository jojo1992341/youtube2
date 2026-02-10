import { SpaDetector } from './spa-detector.js';
import { decideAction, computeDelaySeconds } from './decision-engine.js';
import { extractChannelName, extractVideoMeta } from './channel-extractor.js';
import { likeVideo, dislikeVideo, publishComment } from './youtube-actions.js';
import { UIOverlayFacade } from '../ui/overlay-facade.js';
import { MESSAGE_TYPES } from '../shared/message-types.js';
import { runCalibration } from '../ui/calibration-ui.js';

const overlay = new UIOverlayFacade();
const sessionVideoIds = new Set();
let processing = false;
let activeTimer = null;

async function processVideo() {
  if (processing) return;
  processing = true;
  try {
    const { config, aiConfig, customSelectors } = await sendMessage({ type: MESSAGE_TYPES.GET_CONFIG });
    const channelName = extractChannelName(customSelectors);
    const meta = extractVideoMeta();
    const decision = decideAction({ config, channelName, sessionVideoIds, videoId: meta.videoId });
    if (decision.type === 'stop') return;
    sessionVideoIds.add(meta.videoId);

    if (decision.type === 'skip') {
      overlay.toasts.show(`Ignoré: ${channelName}`, 'info');
      await updateStats('ignored', meta, channelName);
      return;
    }

    if (decision.type === 'consent') {
      const choice = await overlay.modals.showConsent(channelName);
      if (choice.action === 'like') {
        await actLike('manual-like', meta, channelName, customSelectors, config, choice.remember);
      } else if (choice.action === 'dislike') {
        dislikeVideo(customSelectors);
        await rememberIfNeeded(choice.remember, config, decision.normalizedChannel, false);
        await updateStats('dislike', meta, channelName);
      } else {
        await updateStats('ignored', meta, channelName);
      }
      return;
    }

    await actLike('auto-like', meta, channelName, customSelectors, config, decision.reason === 'consent-like');
  } finally {
    processing = false;
  }
}

async function actLike(action, meta, channelName, customSelectors, config, remember = false) {
  const delay = computeDelaySeconds(config.delayBase, config.delayVariation);
  overlay.toasts.show(`Like dans ${delay.toFixed(1)}s...`, 'info');
  if (activeTimer) clearTimeout(activeTimer);

  await new Promise((resolve) => {
    if (delay <= 0) return resolve();
    activeTimer = setTimeout(resolve, delay * 1000);
  });

  const ok = likeVideo(customSelectors);
  if (!ok) {
    overlay.toasts.show('Like impossible (sélecteur manquant)', 'error');
    return;
  }
  if (remember) await rememberIfNeeded(true, config, channelName, true);

  let commented = false;
  const { aiConfig } = await sendMessage({ type: MESSAGE_TYPES.GET_CONFIG });
  if (aiConfig.enabled) {
    commented = await handleCommentFlow(meta, channelName, customSelectors);
  }
  await updateStats(action, meta, channelName, commented);
  overlay.toasts.show('Like appliqué ✓', 'success');
}

async function handleCommentFlow(meta, channelName, customSelectors) {
  try {
    const res = await sendMessage({
      type: MESSAGE_TYPES.GENERATE_COMMENTS,
      payload: { videoTitle: meta.title, channelName, videoDescription: meta.description }
    });
    const comment = res.comments?.[0];
    if (!comment) return false;
    const publication = await publishComment(comment, customSelectors);
    if (publication.success) {
      overlay.toasts.show('Commentaire publié ✓', 'success');
      return true;
    }
    overlay.toasts.show(publication.error || 'Publication commentaire échouée', 'error');
    return false;
  } catch (err) {
    overlay.toasts.show(`IA: ${err.message}`, 'error');
    return false;
  }
}

async function rememberIfNeeded(remember, config, channelName, like) {
  if (!remember) return;
  const payload = { ...config };
  if (like) payload.whitelist = [...new Set([...(payload.whitelist || []), channelName])];
  else payload.blacklist = [...new Set([...(payload.blacklist || []), channelName])];
  await sendMessage({ type: MESSAGE_TYPES.SAVE_CONFIG, payload: { config: payload } });
}

async function updateStats(action, meta, channelName, commented = false) {
  await sendMessage({
    type: MESSAGE_TYPES.UPDATE_STATS,
    payload: {
      action,
      commented,
      videoData: { videoId: meta.videoId, videoTitle: meta.title, channelName }
    }
  });
}

function sendMessage(message) {
  return chrome.runtime.sendMessage(message);
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === MESSAGE_TYPES.RUN_DIAGNOSTIC) {
    runDiagnostic().then(sendResponse);
    return true;
  }
  if (message.type === MESSAGE_TYPES.START_CALIBRATION) {
    runCalibration(overlay)
      .then((customSelectors) => sendMessage({ type: MESSAGE_TYPES.SAVE_SELECTORS, payload: { customSelectors } }))
      .then(() => overlay.toasts.show('Calibration terminée ✓', 'success'));
  }
  return false;
});

async function runDiagnostic() {
  const { customSelectors } = await sendMessage({ type: MESSAGE_TYPES.GET_CONFIG });
  const entries = [
    ['Like', customSelectors.likeButton || 'ytd-watch-metadata ytd-toggle-button-renderer:first-of-type button', true],
    ['Dislike', customSelectors.dislikeButton || 'ytd-watch-metadata ytd-toggle-button-renderer:nth-of-type(2) button', false],
    ['Channel', customSelectors.channelName || 'ytd-watch-metadata ytd-channel-name a', true],
    ['Comment', customSelectors.commentPlaceholder || '#placeholder-area', false],
    ['Submit', customSelectors.commentSubmitButton || 'ytd-button-renderer#submit-button button', false]
  ];

  const results = entries.map(([name, selector, critical]) => {
    const el = document.querySelector(selector);
    const found = Boolean(el);
    const visible = Boolean(el && el.offsetParent !== null);
    const interactive = Boolean(el && !el.disabled && el.getAttribute('aria-hidden') !== 'true');
    return { name, selector, critical, found, visible, interactive };
  });

  return {
    results,
    allCriticalOk: results.filter((r) => r.critical).every((r) => r.found),
    allOk: results.every((r) => r.found)
  };
}

const detector = new SpaDetector(() => processVideo());
detector.start();
processVideo();
window.addEventListener('beforeunload', () => activeTimer && clearTimeout(activeTimer));

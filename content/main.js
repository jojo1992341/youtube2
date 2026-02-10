import { MESSAGE_TYPES } from '../shared/message-types.js';
import { computeEffectiveDelay } from '../shared/validators.js';
import { evaluateDecision } from './decision-engine.js';
import { extractChannelName, getVideoData } from './channel-extractor.js';
import { createSpaDetector } from './spa-detector.js';
import { dislikeVideo, likeVideo, publishComment } from './youtube-actions.js';
import { UIOverlayFacade } from '../ui/overlay-facade.js';

if (!globalThis.chrome?.runtime?.onMessage) {
  console.error('[YT-ALP] chrome.runtime.onMessage indisponible dans content/main.js');
}

const ui = new UIOverlayFacade();
const processed = new Set();
let processing = false;

async function send(type, payload = {}) {
  return chrome.runtime.sendMessage({ type, payload });
}

async function runForCurrentVideo() {
  if (processing) return;
  const video = getVideoData();
  if (!video.videoId || processed.has(video.videoId)) return;

  processing = true;
  try {
    const configRes = await send(MESSAGE_TYPES.GET_CONFIG);
    const { config, aiConfig, customSelectors } = configRes;
    if (!config?.enabled) return;

    const channelName = extractChannelName(customSelectors);
    const decision = evaluateDecision(config, channelName);

    if (decision.decision === 'ask') {
      const userChoice = await ui.showConsent(channelName || 'Chaîne inconnue');
      if (userChoice.action === 'like') {
        likeVideo(customSelectors);
        await send(MESSAGE_TYPES.UPDATE_STATS, { action: 'manual-like', videoData: { ...video, channelName, commented: false } });
      } else if (userChoice.action === 'dislike') {
        dislikeVideo(customSelectors);
        await send(MESSAGE_TYPES.UPDATE_STATS, { action: 'dislike', videoData: { ...video, channelName, commented: false } });
      } else {
        await send(MESSAGE_TYPES.UPDATE_STATS, { action: 'ignored', videoData: { ...video, channelName, commented: false } });
      }
      processed.add(video.videoId);
      return;
    }

    if (decision.decision === 'ignored') {
      await send(MESSAGE_TYPES.UPDATE_STATS, { action: 'ignored', videoData: { ...video, channelName, commented: false } });
      ui.toast('Chaîne ignorée (blacklist/consentement).', 'info');
      processed.add(video.videoId);
      return;
    }

    const delay = computeEffectiveDelay(config.delayBase, config.delayVariation);
    ui.toast(`Like dans ${Math.round(delay)} secondes...`, 'info');
    await new Promise((r) => setTimeout(r, delay * 1000));
    const liked = likeVideo(customSelectors);
    if (!liked) {
      ui.toast('Impossible de cliquer sur Like.', 'error');
      return;
    }

    await send(MESSAGE_TYPES.UPDATE_STATS, { action: decision.decision, videoData: { ...video, channelName, commented: false } });
    ui.toast('Like envoyé ✓', 'success');

    if (aiConfig?.enabled) {
      const aiRes = await send(MESSAGE_TYPES.GENERATE_COMMENTS, { videoTitle: video.videoTitle, channelName, videoDescription: video.videoDescription });
      if (!aiRes.success) throw new Error(aiRes.error);
      let comments = aiRes.comments;

      while (true) {
        const pick = await ui.showCommentPicker(comments);
        if (pick.action === 'cancel') break;
        if (pick.action === 'regen') {
          const regenRes = await send(MESSAGE_TYPES.GENERATE_COMMENTS, {
            videoTitle: video.videoTitle,
            channelName,
            videoDescription: video.videoDescription,
            extraInstructions: pick.extraInstructions
          });
          comments = regenRes.comments;
          continue;
        }
        await publishComment(pick.text, customSelectors);
        await send(MESSAGE_TYPES.UPDATE_STATS, { action: decision.decision, videoData: { ...video, channelName, commented: true } });
        ui.toast('Commentaire publié ✓', 'success');
        break;
      }
    }

    processed.add(video.videoId);
  } catch (error) {
    ui.toast(error.message, 'error');
  } finally {
    processing = false;
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === MESSAGE_TYPES.RUN_DIAGNOSTIC) {
    send(MESSAGE_TYPES.GET_CONFIG).then(({ customSelectors }) => {
      const checks = [
        ['Like', customSelectors.likeButton],
        ['Dislike', customSelectors.dislikeButton],
        ['Channel', customSelectors.channelName],
        ['Comment', customSelectors.commentPlaceholder],
        ['Submit', customSelectors.commentSubmitButton]
      ].map(([name, selector]) => {
        const el = document.querySelector(selector);
        return { name, found: Boolean(el), visible: Boolean(el && el.offsetParent !== null) };
      });
      sendResponse({ success: true, results: checks, allCriticalOk: checks[0].found && checks[2].found });
    });
    return true;
  }

  if (message.type === MESSAGE_TYPES.START_CALIBRATION) {
    ui.toast('Calibration interactive à implémenter: utilisez les sélecteurs custom dans la popup.', 'warning');
    sendResponse({ success: true });
  }
});

runForCurrentVideo();
createSpaDetector(() => setTimeout(runForCurrentVideo, 500));

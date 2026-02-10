import { DEFAULT_SELECTORS } from '../shared/constants.js';

export function extractChannelName(customSelectors = {}) {
  const selector = customSelectors.channelName || DEFAULT_SELECTORS.channelName;
  const node = document.querySelector(selector);
  return node?.textContent?.trim() || '';
}

export function extractVideoData() {
  const url = new URL(window.location.href);
  const videoId = url.searchParams.get('v') || '';
  const videoTitle = document.querySelector('h1.ytd-watch-metadata')?.textContent?.trim() || document.title;
  const videoDescription = document.querySelector('ytd-watch-metadata #description')?.textContent?.trim() || '';
  return { videoId, videoTitle: videoTitle.slice(0, 80), videoDescription };
}

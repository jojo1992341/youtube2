import { DEFAULT_SELECTORS } from '../shared/constants.js';

export function extractChannelName(customSelectors = {}) {
  const selector = customSelectors.channelName || DEFAULT_SELECTORS.channelName;
  const el = document.querySelector(selector);
  return el?.textContent?.trim() || '';
}

export function getVideoData() {
  const url = new URL(window.location.href);
  return {
    videoId: url.searchParams.get('v') || '',
    videoTitle: document.title.replace(' - YouTube', ''),
    videoDescription: document.querySelector('#description-inline-expander')?.textContent?.trim() || ''
  };
}

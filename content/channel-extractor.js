import { DEFAULT_SELECTORS } from '../shared/constants.js';

export function extractChannelName(customSelectors = {}) {
  const selector = customSelectors.channelName || DEFAULT_SELECTORS.channelName;
  const el = document.querySelector(selector);
  return el?.textContent?.trim() || '';
}

export function extractVideoMeta() {
  const title = document.querySelector('h1.ytd-watch-metadata yt-formatted-string')?.textContent?.trim() || document.title;
  const description = document.querySelector('#description-inline-expander')?.textContent?.trim() || '';
  const videoId = new URL(location.href).searchParams.get('v') || '';
  return { title, description: description.slice(0, 200), videoId };
}

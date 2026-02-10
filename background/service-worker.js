import { setupMessageRouter } from './message-router.js';

setupMessageRouter();

chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    await chrome.storage.local.set({ internal: { calibrationComplete: false, extensionVersion: '5.0.0', lastVideoUrl: '' } });
    await chrome.tabs.create({ url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' });
  }
});

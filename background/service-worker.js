import { StorageService } from './storage-service.js';
import { createMessageRouter } from './message-router.js';

const storage = new StorageService();
await storage.init();
const router = createMessageRouter(storage);

chrome.runtime.onInstalled.addListener(async () => {
  const internal = await storage.get('internal');
  if (!internal?.calibrationComplete) {
    await chrome.tabs.create({ url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' });
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  router(message, sender)
    .then(sendResponse)
    .catch((error) => sendResponse({ error: error.message }));
  return true;
});

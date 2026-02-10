import { storageService } from './storage-service.js';
import { handleMessage } from './message-router.js';

await storageService.ensureDefaults();

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  handleMessage(message)
    .then((response) => sendResponse({ success: true, ...response }))
    .catch((error) => sendResponse({ success: false, error: error.message }));
  return true;
});

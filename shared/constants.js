export const LOG_PREFIX = '[YT-ALP]';

export const DEFAULT_CONFIG = {
  enabled: true,
  delayBase: 5,
  delayVariation: 20,
  whitelist: [],
  blacklist: [],
  consentMemory: {}
};

export const DEFAULT_AI_CONFIG = {
  enabled: false,
  provider: 'openrouter',
  openrouterApiKey: '',
  groqApiKey: '',
  selectedModel: '',
  customPrompt: '',
  autoComment: false
};

export const DEFAULT_SELECTORS = {
  likeButton: 'ytd-watch-metadata #top-level-buttons-computed ytd-toggle-button-renderer:first-child button',
  dislikeButton: 'ytd-watch-metadata #top-level-buttons-computed ytd-toggle-button-renderer:nth-child(2) button',
  channelName: 'ytd-watch-metadata ytd-channel-name a',
  commentPlaceholder: 'ytd-comments ytd-comment-simplebox-renderer #placeholder-area',
  commentSubmitButton: 'ytd-comments ytd-commentbox #submit-button button'
};

export const DEFAULT_STATS = {
  totalLikes: 0,
  autoLikes: 0,
  manualLikes: 0,
  ignored: 0,
  commentsPosted: 0,
  lastReset: new Date().toISOString()
};

export const DEFAULT_INTERNAL = {
  calibrationComplete: false,
  lastVideoUrl: '',
  extensionVersion: '5.0.0'
};

export const MAX_HISTORY = 50;

export const CALIBRATION_STEPS = [
  'likeButton',
  'dislikeButton',
  'channelName',
  'commentPlaceholder',
  'commentSubmitButton'
];

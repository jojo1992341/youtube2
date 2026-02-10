export const EXTENSION_PREFIX = '[YT-ALP]';

export const DEFAULT_SELECTORS = {
  likeButton: 'ytd-watch-metadata ytd-toggle-button-renderer:first-of-type button',
  dislikeButton: 'ytd-watch-metadata ytd-toggle-button-renderer:nth-of-type(2) button',
  channelName: 'ytd-watch-metadata ytd-channel-name a',
  commentPlaceholder: '#placeholder-area',
  commentSubmitButton: 'ytd-button-renderer#submit-button button'
};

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

export const DEFAULT_STATS = {
  totalLikes: 0,
  autoLikes: 0,
  manualLikes: 0,
  ignored: 0,
  commentsPosted: 0,
  lastReset: new Date(0).toISOString()
};

export const DEFAULT_STORAGE = {
  config: DEFAULT_CONFIG,
  aiConfig: DEFAULT_AI_CONFIG,
  customSelectors: {
    likeButton: '',
    dislikeButton: '',
    channelName: '',
    commentPlaceholder: '',
    commentSubmitButton: ''
  },
  stats: DEFAULT_STATS,
  history: [],
  internal: {
    calibrationComplete: false,
    lastVideoUrl: '',
    extensionVersion: '5.0.0'
  }
};

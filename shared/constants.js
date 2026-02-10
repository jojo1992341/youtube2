export const EXTENSION_VERSION = '5.0.0';
export const LOG_PREFIX = '[YT-ALP]';

export const DEFAULT_SELECTORS = {
  likeButton: 'ytd-watch-metadata segmented-like-dislike-button-view-model button[aria-pressed]',
  dislikeButton: 'ytd-watch-metadata segmented-like-dislike-button-view-model button:nth-of-type(2)',
  channelName: 'ytd-watch-metadata ytd-channel-name a, ytd-video-owner-renderer #channel-name a',
  commentPlaceholder: '#placeholder-area, ytd-comment-simplebox-renderer #placeholder-area',
  commentSubmitButton: 'ytd-commentbox #submit-button button, #submit-button yt-button-shape button'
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
    extensionVersion: EXTENSION_VERSION
  }
};

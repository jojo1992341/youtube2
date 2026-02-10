import { DEFAULT_STORAGE } from '../shared/constants.js';

class StorageService {
  constructor() {
    this.cache = new Map();
    this.queue = Promise.resolve();
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      Object.entries(changes).forEach(([key, value]) => this.cache.set(key, value.newValue));
    });
  }

  async ensureDefaults() {
    const current = await chrome.storage.local.get(Object.keys(DEFAULT_STORAGE));
    const missing = {};
    Object.entries(DEFAULT_STORAGE).forEach(([key, value]) => {
      if (typeof current[key] === 'undefined') {
        missing[key] = structuredClone(value);
      }
    });
    if (Object.keys(missing).length > 0) await chrome.storage.local.set(missing);
  }

  async get(key) {
    if (this.cache.has(key)) return structuredClone(this.cache.get(key));
    const res = await chrome.storage.local.get(key);
    const val = typeof res[key] === 'undefined' ? structuredClone(DEFAULT_STORAGE[key]) : res[key];
    this.cache.set(key, val);
    return structuredClone(val);
  }

  async set(key, value) {
    this.cache.set(key, structuredClone(value));
    this.queue = this.queue.then(() => chrome.storage.local.set({ [key]: value }));
    await this.queue;
  }

  async update(key, updater) {
    const current = await this.get(key);
    const next = await updater(current);
    await this.set(key, next);
    return next;
  }

  async clear() {
    this.cache.clear();
    await chrome.storage.local.clear();
    await this.ensureDefaults();
  }
}

export const storageService = new StorageService();

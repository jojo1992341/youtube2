import { DEFAULT_STORAGE } from '../shared/constants.js';

export class StorageService {
  constructor() {
    this.cache = new Map();
  }

  async init() {
    const stored = await chrome.storage.local.get();
    const merged = { ...DEFAULT_STORAGE, ...stored };
    Object.entries(merged).forEach(([k, v]) => this.cache.set(k, v));
  }

  async get(key) {
    if (this.cache.has(key)) return this.cache.get(key);
    const data = await chrome.storage.local.get(key);
    const value = data[key] ?? DEFAULT_STORAGE[key];
    this.cache.set(key, value);
    return value;
  }

  async set(key, value) {
    this.cache.set(key, value);
    await chrome.storage.local.set({ [key]: value });
  }

  async update(key, updater) {
    const current = await this.get(key);
    const next = updater(current);
    await this.set(key, next);
    return next;
  }
}

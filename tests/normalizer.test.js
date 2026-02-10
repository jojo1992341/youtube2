import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeChannelName } from '../content/normalizer.js';

test('normalize trims, lowercases and removes invisible chars', () => {
  assert.equal(normalizeChannelName('\u200B@My  Channel\u00A0'), '@my channel');
});

test('normalize preserves unicode in NFC form', () => {
  const nfd = 'Cafe\u0301';
  assert.equal(normalizeChannelName(nfd), 'café');
});

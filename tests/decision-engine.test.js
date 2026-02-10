import test from 'node:test';
import assert from 'node:assert/strict';
import { decideAction, computeDelaySeconds } from '../content/decision-engine.js';

const baseConfig = {
  enabled: true,
  whitelist: ['@good'],
  blacklist: ['@bad'],
  consentMemory: { '@mem': 'like', '@no': 'dislike' }
};

test('blacklist takes priority', () => {
  const res = decideAction({ config: { ...baseConfig, whitelist: ['@bad'] }, channelName: '@Bad', videoId: '1', sessionVideoIds: new Set() });
  assert.equal(res.type, 'skip');
});

test('unknown channel asks consent', () => {
  const res = decideAction({ config: baseConfig, channelName: '@new', videoId: '2', sessionVideoIds: new Set() });
  assert.equal(res.type, 'consent');
});

test('delay stays in range', () => {
  const value = computeDelaySeconds(10, 30, () => 1);
  assert.equal(value, 13);
});

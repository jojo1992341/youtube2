import assert from 'node:assert/strict';
import { normalizeChannelName } from '../content/normalizer.js';
import { decideAction, computeDelaySeconds } from '../content/decision-engine.js';

assert.equal(normalizeChannelName(' \u200B@My  Channel '), '@my channel');

const config = {
  enabled: true,
  whitelist: ['@A'],
  blacklist: ['@B'],
  consentMemory: { '@C': 'like', '@D': 'dislike' }
};
assert.equal(decideAction({ enabled: true, channelName: '@B', config, alreadyProcessed: false }).type, 'skip');
assert.equal(decideAction({ enabled: true, channelName: '@A', config, alreadyProcessed: false }).type, 'auto-like');
assert.equal(decideAction({ enabled: true, channelName: '@C', config, alreadyProcessed: false }).type, 'auto-like');
assert.equal(decideAction({ enabled: true, channelName: '@Z', config, alreadyProcessed: false }).type, 'consent');

for (let i = 0; i < 100; i += 1) {
  const d = computeDelaySeconds(10, 30);
  assert.ok(d >= 7 && d <= 13);
}

console.log('core tests passed');

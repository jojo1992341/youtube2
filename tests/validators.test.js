import test from 'node:test';
import assert from 'node:assert/strict';
import { clampInt, validateDelayConfig, validateAiConfig } from '../shared/validators.js';

test('clampInt clamps and rounds', () => {
  assert.equal(clampInt(700.4, 0, 600, 5), 600);
  assert.equal(clampInt(-1, 0, 600, 5), 0);
});

test('validateDelayConfig clamps boundaries', () => {
  const result = validateDelayConfig({ delayBase: -20, delayVariation: 999 });
  assert.equal(result.delayBase, 0);
  assert.equal(result.delayVariation, 100);
});

test('validateAiConfig requires api key when enabled', () => {
  assert.equal(validateAiConfig({ enabled: true, provider: 'groq', groqApiKey: '', selectedModel: 'x' }).ok, false);
});

export const clampInt = (value, min, max, fallback = min) => {
  const n = Number.isFinite(Number(value)) ? Math.round(Number(value)) : fallback;
  return Math.min(max, Math.max(min, n));
};

export const validateDelayConfig = (config) => ({
  ...config,
  delayBase: clampInt(config.delayBase, 0, 600, 5),
  delayVariation: clampInt(config.delayVariation, 0, 100, 20)
});

export const validateAiConfig = (aiConfig) => {
  if (!aiConfig.enabled) return { ok: true };
  if (!aiConfig.provider) return { ok: false, error: 'Provider non sélectionné' };
  const key = aiConfig.provider === 'openrouter' ? aiConfig.openrouterApiKey : aiConfig.groqApiKey;
  if (!key) return { ok: false, error: 'Clé API manquante' };
  if (!aiConfig.selectedModel) return { ok: false, error: 'Modèle non sélectionné' };
  return { ok: true };
};

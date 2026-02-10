import { generateWithGroq, fetchGroqModels } from './groq-service.js';
import { generateWithOpenRouter, fetchOpenRouterModels } from './openrouter-service.js';
import { validateAiConfig } from '../shared/validators.js';

const SYSTEM_PROMPT = `Tu es un assistant qui génère des commentaires YouTube authentiques et engageants.
Génère exactement 5 variantes entre 10 et 280 caractères.
Réponds UNIQUEMENT en JSON valide: {"comments":["...","...","...","...","..."]}`;

export async function fetchModels(aiConfig, provider) {
  if (provider === 'openrouter') return fetchOpenRouterModels(aiConfig.openrouterApiKey);
  return fetchGroqModels(aiConfig.groqApiKey);
}

export async function generateComments(aiConfig, payload, extraInstruction = '') {
  const validation = validateAiConfig(aiConfig);
  if (!validation.ok) throw new Error(validation.error);

  const userPrompt = `Vidéo: "${payload.videoTitle}"\nChaîne: "${payload.channelName}"\nDescription: "${payload.videoDescription}"\n${extraInstruction}`;
  const messages = [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: userPrompt }];

  const raw = aiConfig.provider === 'openrouter'
    ? await generateWithOpenRouter(aiConfig.openrouterApiKey, aiConfig.selectedModel, messages)
    : await generateWithGroq(aiConfig.groqApiKey, aiConfig.selectedModel, messages);

  const text = raw.choices?.[0]?.message?.content || '{}';
  const parsed = safeJson(text);
  if (!Array.isArray(parsed.comments) || parsed.comments.length !== 5) {
    throw new Error('Réponse IA invalide');
  }
  return parsed.comments;
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start >= 0 && end > start) return JSON.parse(text.slice(start, end + 1));
    throw new Error('JSON IA invalide');
  }
}

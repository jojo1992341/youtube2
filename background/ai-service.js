import { generateGroqComments, fetchGroqModels } from './groq-service.js';
import { generateOpenRouterComments, fetchOpenRouterModels } from './openrouter-service.js';

const SYSTEM_PROMPT = `Tu es un assistant qui génère des commentaires YouTube authentiques et engageants.\n\nRègles :\n- Génère exactement 5 variantes de commentaires\n- Chaque commentaire fait entre 10 et 280 caractères\n- Le ton doit être naturel, comme un vrai spectateur\n- Évite les formulations génériques ou spam\n- Adapte le style au contexte de la vidéo\n- Réponds UNIQUEMENT en JSON valide avec ce format :\n{\n  "comments": ["commentaire 1", "commentaire 2", "commentaire 3", "commentaire 4", "commentaire 5"]\n}`;

const parseComments = (raw) => {
  const content = raw?.choices?.[0]?.message?.content?.trim() || '{}';
  const maybeJson = content.slice(content.indexOf('{'), content.lastIndexOf('}') + 1);
  const parsed = JSON.parse(maybeJson || '{}');
  if (!Array.isArray(parsed.comments)) throw new Error('Invalid comments payload');
  return parsed.comments.slice(0, 5);
};

export async function fetchModels(provider, apiKey) {
  if (provider === 'openrouter') return fetchOpenRouterModels(apiKey);
  if (provider === 'groq') return fetchGroqModels(apiKey);
  throw new Error('Unsupported provider');
}

export async function generateComments(aiConfig, payload) {
  const userPrompt = `Vidéo : "${payload.videoTitle}"\nChaîne : "${payload.channelName}"\nDescription : "${(payload.videoDescription || '').slice(0, 200)}"\n${payload.extraInstructions || ''}\n\nGénère 5 commentaires adaptés à cette vidéo.`;
  const messages = [
    { role: 'system', content: `${SYSTEM_PROMPT}\n${aiConfig.customPrompt || ''}` },
    { role: 'user', content: userPrompt }
  ];

  const apiKey = aiConfig.provider === 'openrouter' ? aiConfig.openrouterApiKey : aiConfig.groqApiKey;
  const req = { apiKey, model: aiConfig.selectedModel, messages };

  const raw = aiConfig.provider === 'openrouter'
    ? await generateOpenRouterComments(req)
    : await generateGroqComments(req);

  return parseComments(raw);
}

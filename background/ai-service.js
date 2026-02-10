import { generateGroqComments } from './groq-service.js';
import { generateOpenRouterComments } from './openrouter-service.js';

const SYSTEM_PROMPT = `Tu es un assistant qui génère des commentaires YouTube authentiques et engageants.
Règles :
- Génère exactement 5 variantes de commentaires
- Chaque commentaire fait entre 10 et 280 caractères
- Le ton doit être naturel, comme un vrai spectateur
- Évite les formulations génériques ou spam
- Adapte le style au contexte de la vidéo
- Réponds UNIQUEMENT en JSON valide avec ce format :
{"comments":["c1","c2","c3","c4","c5"]}`;

function parseComments(rawText) {
  try {
    const parsed = JSON.parse(rawText);
    if (Array.isArray(parsed.comments)) return parsed.comments.slice(0, 5);
  } catch {
    const match = rawText.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        const parsed = JSON.parse(match[0]);
        if (Array.isArray(parsed.comments)) return parsed.comments.slice(0, 5);
      } catch {
        return null;
      }
    }
  }
  return null;
}

export async function generateComments(aiConfig, payload, extraInstructions = '') {
  const key = aiConfig.provider === 'groq' ? aiConfig.groqApiKey : aiConfig.openrouterApiKey;
  if (!aiConfig.enabled) throw new Error('IA désactivée');
  if (!aiConfig.provider) throw new Error('Provider non sélectionné');
  if (!key) throw new Error('Clé API manquante');
  if (!aiConfig.selectedModel) throw new Error('Modèle non sélectionné');

  const userPrompt = `Vidéo : "${payload.videoTitle}"\nChaîne : "${payload.channelName}"\nDescription : "${(payload.videoDescription || '').slice(0, 200)}"\n${aiConfig.customPrompt || ''}\n${extraInstructions}\nGénère 5 commentaires adaptés à cette vidéo.`;

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: userPrompt }
  ];

  const response = aiConfig.provider === 'groq'
    ? await generateGroqComments({ apiKey: key, model: aiConfig.selectedModel, messages })
    : await generateOpenRouterComments({ apiKey: key, model: aiConfig.selectedModel, messages });

  const content = response?.choices?.[0]?.message?.content || '';
  const comments = parseComments(content);
  if (!comments || comments.length < 1) throw new Error('Réponse JSON invalide');
  return comments.slice(0, 5);
}

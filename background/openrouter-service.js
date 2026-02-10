const ENDPOINT = 'https://openrouter.ai/api/v1';

export async function fetchOpenRouterModels(apiKey) {
  const res = await fetch(`${ENDPOINT}/models`, {
    headers: { Authorization: `Bearer ${apiKey}` }
  });
  if (!res.ok) throw new Error(`OpenRouter models error: ${res.status}`);
  const body = await res.json();
  return (body.data || [])
    .filter((model) => model.id?.includes(':free'))
    .sort((a, b) => (a.pricing?.latency ?? 999999) - (b.pricing?.latency ?? 999999))
    .map((m) => ({ id: m.id, name: m.name || m.id }));
}

export async function generateOpenRouterComments({ apiKey, model, messages }) {
  const res = await fetch(`${ENDPOINT}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({ model, messages, temperature: 0.8 })
  });
  if (!res.ok) throw new Error(`OpenRouter generation error: ${res.status}`);
  return res.json();
}

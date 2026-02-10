const BASE = 'https://openrouter.ai/api/v1';

export async function fetchOpenRouterModels(apiKey) {
  const res = await fetch(`${BASE}/models`, {
    headers: { Authorization: `Bearer ${apiKey}` }
  });
  if (!res.ok) throw new Error(`OpenRouter models failed (${res.status})`);
  const json = await res.json();
  return (json.data || [])
    .filter((m) => m.id?.includes(':free'))
    .sort((a, b) => (a.pricing?.latency ?? Number.MAX_SAFE_INTEGER) - (b.pricing?.latency ?? Number.MAX_SAFE_INTEGER))
    .map((m) => ({ id: m.id, name: m.name || m.id }));
}

export async function generateOpenRouterComments({ apiKey, model, messages }) {
  const res = await fetch(`${BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({ model, messages, temperature: 0.8 })
  });
  if (!res.ok) throw new Error(`OpenRouter completion failed (${res.status})`);
  return res.json();
}

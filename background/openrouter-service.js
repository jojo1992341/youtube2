const BASE = 'https://openrouter.ai/api/v1';

export async function fetchOpenRouterModels(apiKey) {
  const res = await fetch(`${BASE}/models`, { headers: { Authorization: `Bearer ${apiKey}` } });
  if (!res.ok) throw new Error(`OpenRouter models failed (${res.status})`);
  const data = await res.json();
  return (data.data || [])
    .filter((m) => m.id?.includes(':free'))
    .sort((a, b) => (a.pricing?.latency ?? 9999) - (b.pricing?.latency ?? 9999))
    .map((m) => ({ id: m.id, name: m.name || m.id }));
}

export async function generateWithOpenRouter(apiKey, model, messages) {
  const res = await fetch(`${BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, messages, temperature: 0.9 })
  });
  if (!res.ok) throw new Error(`OpenRouter generation failed (${res.status})`);
  return res.json();
}

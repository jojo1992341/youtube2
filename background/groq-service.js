const BASE = 'https://api.groq.com/openai/v1';

export async function fetchGroqModels(apiKey) {
  const res = await fetch(`${BASE}/models`, { headers: { Authorization: `Bearer ${apiKey}` } });
  if (!res.ok) throw new Error(`Groq models failed (${res.status})`);
  const data = await res.json();
  return (data.data || []).sort((a, b) => a.id.localeCompare(b.id)).map((m) => ({ id: m.id, name: m.id }));
}

export async function generateWithGroq(apiKey, model, messages) {
  const res = await fetch(`${BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, messages, temperature: 0.8 })
  });
  if (!res.ok) throw new Error(`Groq generation failed (${res.status})`);
  return res.json();
}

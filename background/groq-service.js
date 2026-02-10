const ENDPOINT = 'https://api.groq.com/openai/v1';

export async function fetchGroqModels(apiKey) {
  const res = await fetch(`${ENDPOINT}/models`, {
    headers: { Authorization: `Bearer ${apiKey}` }
  });
  if (!res.ok) throw new Error(`Groq models error: ${res.status}`);
  const body = await res.json();
  return (body.data || [])
    .sort((a, b) => (a.id || '').localeCompare(b.id || ''))
    .map((m) => ({ id: m.id, name: m.id }));
}

export async function generateGroqComments({ apiKey, model, messages }) {
  const res = await fetch(`${ENDPOINT}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({ model, messages, temperature: 0.8 })
  });
  if (!res.ok) throw new Error(`Groq generation error: ${res.status}`);
  return res.json();
}

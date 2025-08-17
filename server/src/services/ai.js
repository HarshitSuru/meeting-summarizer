import fetch from 'node-fetch';

const API_URL = 'https://api.groq.com/openai/v1/chat/completions'; // OpenAI-compatible route

export async function summarizeWithAI(transcriptText, customPrompt) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('Missing GROQ_API_KEY');

  const model = process.env.GROQ_MODEL || 'llama-3.1-70b-versatile';

  const system = [
    'You are an assistant that produces clean, highly structured meeting summaries.',
    'Respect the user\'s custom instruction.',
    'Prefer concise bullet points, clear headings, and extract action items with owners and due dates when present.',
  ].join(' ');

  const user = [
    `CUSTOM INSTRUCTION: ${customPrompt}`,
    '',
    'TRANSCRIPT:',
    transcriptText,
  ].join('\n');

  const body = {
    model,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user }
    ],
    temperature: 0.2,
  };

  const resp = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    const txt = await resp.text();
    throw new Error(`Groq API error: ${resp.status} ${txt}`);
  }
  const data = await resp.json();
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error('No summary returned');
  return content;
}

// Simple local heuristic fallback if no API key / API fails
export function localFallbackSummarize(transcriptText, customPrompt) {
  const lines = transcriptText.split(/\r?\n/).map(s => s.strip?.() ?? s.trim()).filter(Boolean);
  const joined = lines.join(' ');

  // Extract sentences (very naive)
  const sentences = joined.split(/(?<=[.!?])\s+/);
  const firstSentences = sentences.slice(0, 6);

  // Find "action items" heuristically
  const actionRegex = /\b(will|todo|to-do|assign|deadline|by\s+\w+day|follow up|next step|action)\b/i;
  const actions = sentences.filter(s => actionRegex.test(s)).slice(0, 8);

  const header = `### Summary (Fallback)\nInstruction: ${customPrompt}\n`;
  const bullets = firstSentences.map(s => `- ${s}`).join('\n');
  const actionBlock = actions.length ? ('\n\n**Action Items**\n' + actions.map(a => `- ${a}`).join('\n')) : '';

  return header + '\n' + bullets + actionBlock;
}
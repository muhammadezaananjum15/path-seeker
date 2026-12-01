import { NextRequest } from 'next/server';
import { tryProxyToBackend } from '../../../lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const cloned = request.clone();
  const proxied = await tryProxyToBackend(request, 'chatbot/ask');
  if (proxied) return proxied;

  let body: { message?: unknown; history?: unknown };
  try {
    body = await cloned.json();
  } catch {
    return Response.json({ success: false, message: 'Send a question to the assistant.' }, { status: 400 });
  }

  if (typeof body.message !== 'string' || !body.message.trim()) {
    return Response.json({ success: false, message: 'Write a question to get started.' }, { status: 400 });
  }
  if (body.message.length > 2000) {
    return Response.json({ success: false, message: 'Please keep each question under 2,000 characters.' }, { status: 413 });
  }

  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_AGENT_PLATFORM_API_KEY || '').trim();
  if (!apiKey) {
    return Response.json(
      { success: false, message: 'PathSeeker’s assistant service is unavailable right now. You can still explore the quiz, career paths, and field notes.' },
      { status: 503 },
    );
  }

  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: body.message.trim() }] }],
        systemInstruction: { parts: [{ text: 'You are PathSeeker’s career guide. Give practical, encouraging, concise tech career guidance.' }] },
        generationConfig: { maxOutputTokens: 800, temperature: 0.65 },
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error('Gemini unavailable');
    const data = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim();
    if (!text) throw new Error('Empty response');
    return Response.json({ success: true, response: text });
  } catch {
    return Response.json(
      { success: false, message: 'PathSeeker’s assistant service is unavailable right now. You can still explore the quiz, career paths, and field notes.' },
      { status: 503 },
    );
  }
}

import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

function backendBase() {
  return (process.env.PATHSEEKER_API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE_URL ||
    (process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:5000/api' : '')).replace(/\/$/, '');
}

export async function POST(request: NextRequest) {
  let body: { message?: unknown; history?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false, message: 'Send a question to the assistant.' }, { status: 400 });
  }

  if (typeof body.message !== 'string' || !body.message.trim()) {
    return Response.json({ success: false, message: 'Write a question to get started.' }, { status: 400 });
  }
  if (body.message.length > 2000) {
    return Response.json({ success: false, message: 'Please keep each question under 2,000 characters.' }, { status: 413 });
  }

  const base = backendBase();
  if (!base) return Response.json({ success: false, message: 'Configure PATHSEEKER_API_BASE_URL for the assistant service.' }, { status: 503 });

  try {
    const upstream = await fetch(`${base}/chatbot/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ message: body.message, history: Array.isArray(body.history) ? body.history.slice(-10) : [] }),
      cache: 'no-store',
      signal: AbortSignal.timeout(30000),
    });
    const responseBody = await upstream.text();
    return new Response(responseBody, {
      status: upstream.status,
      headers: { 'Content-Type': upstream.headers.get('content-type') || 'application/json' },
    });
  } catch {
    return Response.json({ success: false, message: 'PathSeeker’s assistant service is unavailable right now. You can still explore the quiz, career paths, and field notes.' }, { status: 503 });
  }
}

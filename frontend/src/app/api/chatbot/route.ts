import { NextRequest } from 'next/server';
import { tryProxyToBackend } from '../../../lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  // Account conversations go through the authenticated endpoint so the API can persist them.
  const hasSession = request.cookies.has('accessToken') || Boolean(request.headers.get('authorization')?.startsWith('Bearer '));
  const endpoint = hasSession ? 'chatbot/message' : 'chatbot/ask';
  const response = await tryProxyToBackend(request, endpoint);

  // A missing API must be visible to the user instead of silently switching AI providers.
  return response || Response.json(
    { success: false, message: 'The PathSeeker assistant API is unavailable. Please try again shortly.' },
    { status: 503 },
  );
}

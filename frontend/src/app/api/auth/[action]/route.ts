import { NextRequest } from 'next/server';
import { tryProxyToBackend } from '../../../../lib/backendProxy';
import { handleAuthDirect } from '../../../../lib/directBackend';

export const dynamic = 'force-dynamic';

const allowedActions = new Set([
  'register', 'verify-otp', 'resend-otp', 'login', 'refresh', 'logout',
  'forgot-password', 'reset-password', 'me',
]);

async function forward(request: NextRequest, action: string) {
  if (!allowedActions.has(action)) {
    return Response.json({ success: false, message: 'Unknown account action.' }, { status: 404 });
  }
  const proxied = await tryProxyToBackend(request, `auth/${action}`);
  if (proxied) return proxied;
  return handleAuthDirect(request, action);
}

type RouteContext = { params: Promise<{ action: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  const { action } = await context.params;
  return forward(request, action);
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { action } = await context.params;
  return forward(request, action);
}

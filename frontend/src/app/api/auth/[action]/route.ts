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
  try {
    const proxied = await tryProxyToBackend(request, `auth/${action}`);
    return proxied || await handleAuthDirect(request, action);
  } catch (error) {
    console.error(`[Auth API] ${action} failed (${error instanceof Error ? error.name : 'unknown error'}).`);
    return Response.json({ success: false, message: 'The account service could not complete this request. If signup may have succeeded, try signing in with the same email before creating another account.' }, { status: 503 });
  }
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

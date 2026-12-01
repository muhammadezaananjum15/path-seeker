import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

const allowedActions = new Set([
  'register', 'verify-otp', 'resend-otp', 'login', 'refresh', 'logout',
  'forgot-password', 'reset-password', 'me',
]);

function backendBase() {
  return (process.env.PATHSEEKER_API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE_URL ||
    (process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:5000/api' : '')).replace(/\/$/, '');
}

async function forward(request: NextRequest, action: string) {
  if (!allowedActions.has(action)) return Response.json({ success: false, message: 'Unknown account action.' }, { status: 404 });
  const base = backendBase();
  if (!base) return Response.json({ success: false, message: 'Configure PATHSEEKER_API_BASE_URL for the account service.' }, { status: 503 });

  try {
    const url = `${base}/auth/${action}`;
    const headers = new Headers({ Accept: 'application/json' });
    const authorization = request.headers.get('authorization');
    const cookie = request.headers.get('cookie');
    const contentType = request.headers.get('content-type');
    if (authorization) headers.set('authorization', authorization);
    if (cookie) headers.set('cookie', cookie);
    if (contentType) headers.set('content-type', contentType);

    const hasBody = !['GET', 'HEAD'].includes(request.method);
    const upstream = await fetch(url, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      cache: 'no-store',
      signal: AbortSignal.timeout(12000),
    });

    const responseHeaders = new Headers({ 'Content-Type': upstream.headers.get('content-type') || 'application/json' });
    const cookieHeaders = (upstream.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie?.();
    if (cookieHeaders?.length) for (const value of cookieHeaders) responseHeaders.append('set-cookie', value);
    else if (upstream.headers.get('set-cookie')) responseHeaders.set('set-cookie', upstream.headers.get('set-cookie')!);

    return new Response(await upstream.arrayBuffer(), { status: upstream.status, headers: responseHeaders });
  } catch {
    return Response.json({ success: false, message: 'PathSeeker account service is unavailable. Start the local API server or configure PATHSEEKER_API_BASE_URL.' }, { status: 503 });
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

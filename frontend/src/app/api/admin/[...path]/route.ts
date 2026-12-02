import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

function backendBase() {
  return (
    process.env.PATHSEEKER_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    (process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:5000/api' : '')
  ).replace(/\/$/, '');
}

async function forward(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const base = backendBase();
  if (!base) {
    return Response.json({ success: false, message: 'Configure PATHSEEKER_API_BASE_URL for the admin service.' }, { status: 503 });
  }
  const { path } = await context.params;
  const target = `${base}/admin/${path.join('/')}${request.nextUrl.search}`;

  try {
    const headers = new Headers({ Accept: 'application/json' });
    const authorization = request.headers.get('authorization');
    if (authorization) headers.set('authorization', authorization);
    const cookie = request.headers.get('cookie');
    if (cookie) headers.set('cookie', cookie);
    if (request.headers.get('content-type')) headers.set('content-type', request.headers.get('content-type')!);

    const hasBody = !['GET', 'HEAD'].includes(request.method);
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    return new Response(await upstream.arrayBuffer(), {
      status: upstream.status,
      headers: { 'Content-Type': upstream.headers.get('content-type') || 'application/json' },
    });
  } catch {
    return Response.json({ success: false, message: 'Admin API is unavailable.' }, { status: 503 });
  }
}

export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) { return forward(request, context); }
export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) { return forward(request, context); }
export async function PUT(request: NextRequest, context: { params: Promise<{ path: string[] }> }) { return forward(request, context); }
export async function PATCH(request: NextRequest, context: { params: Promise<{ path: string[] }> }) { return forward(request, context); }
export async function DELETE(request: NextRequest, context: { params: Promise<{ path: string[] }> }) { return forward(request, context); }

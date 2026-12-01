import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';
type RouteContext = { params: Promise<{ id: string }> };

function backendBase() {
  return (process.env.PATHSEEKER_API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE_URL ||
    (process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:5000/api' : '')).replace(/\/$/, '');
}

async function forward(request: NextRequest, context: RouteContext) {
  const base = backendBase();
  if (!base) return Response.json({ success: false, message: 'Configure PATHSEEKER_API_BASE_URL for the account service.' }, { status: 503 });
  const { id } = await context.params;
  if (!/^[a-f\d]{24}$/i.test(id)) return Response.json({ success: false, message: 'Career map not found.' }, { status: 404 });
  try {
    const headers = new Headers({ Accept: 'application/json' });
    const authorization = request.headers.get('authorization');
    if (authorization) headers.set('authorization', authorization);
    if (request.headers.get('content-type')) headers.set('content-type', request.headers.get('content-type')!);
    const hasBody = !['GET', 'HEAD'].includes(request.method);
    const upstream = await fetch(`${base}/career-path/${id}`, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      cache: 'no-store',
      signal: AbortSignal.timeout(12000),
    });
    return new Response(await upstream.arrayBuffer(), {
      status: upstream.status,
      headers: { 'Content-Type': upstream.headers.get('content-type') || 'application/json' },
    });
  } catch {
    return Response.json({ success: false, message: 'PathSeeker account service is unavailable. Start the local API server or configure PATHSEEKER_API_BASE_URL.' }, { status: 503 });
  }
}

export async function GET(request: NextRequest, context: RouteContext) { return forward(request, context); }
export async function PATCH(request: NextRequest, context: RouteContext) { return forward(request, context); }
export async function DELETE(request: NextRequest, context: RouteContext) { return forward(request, context); }

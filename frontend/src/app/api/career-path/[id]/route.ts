import { NextRequest } from 'next/server';
import { tryProxyToBackend } from '../../../../lib/backendProxy';

export const dynamic = 'force-dynamic';
type RouteContext = { params: Promise<{ id: string }> };

async function forward(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return Response.json({ success: false, message: 'Career map not found.' }, { status: 404 });
  }
  const proxied = await tryProxyToBackend(request, `career-path/${id}`);
  return proxied || Response.json(
    { success: false, message: 'The career map API is unavailable. Please try again shortly.' },
    { status: 503 },
  );
}

export async function GET(request: NextRequest, context: RouteContext) { return forward(request, context); }
export async function PATCH(request: NextRequest, context: RouteContext) { return forward(request, context); }
export async function DELETE(request: NextRequest, context: RouteContext) { return forward(request, context); }

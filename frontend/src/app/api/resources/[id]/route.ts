import { NextRequest } from 'next/server';
import { tryProxyToBackend } from '../../../../lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return Response.json({ success: false, message: 'Resource not found.' }, { status: 404 });
  }
  const proxied = await tryProxyToBackend(request, `resources/${id}`);
  if (proxied) return proxied;

  return Response.json({ success: false, message: 'Resource service unavailable.' }, { status: 503 });
}

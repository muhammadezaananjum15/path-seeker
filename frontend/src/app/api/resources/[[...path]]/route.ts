import { NextRequest } from 'next/server';
import { tryProxyToBackend } from '../../../../lib/backendProxy';

export const dynamic = 'force-dynamic';

async function forward(request: NextRequest, context: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await context.params;
  const result = await tryProxyToBackend(request, `resources${path.length ? `/${path.join('/')}` : ''}${request.nextUrl.search}`);
  return result || Response.json({ success: false, message: 'Resource service is unavailable.' }, { status: 503 });
}

export async function GET(request: NextRequest, context: { params: Promise<{ path?: string[] }> }) { return forward(request, context); }
export async function POST(request: NextRequest, context: { params: Promise<{ path?: string[] }> }) { return forward(request, context); }
export async function PUT(request: NextRequest, context: { params: Promise<{ path?: string[] }> }) { return forward(request, context); }
export async function DELETE(request: NextRequest, context: { params: Promise<{ path?: string[] }> }) { return forward(request, context); }

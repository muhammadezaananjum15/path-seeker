import { NextRequest } from 'next/server';
import { tryProxyToBackend } from '../../../lib/backendProxy';

export const dynamic = 'force-dynamic';

async function forward(request: NextRequest) {
  const proxied = await tryProxyToBackend(request, 'career-path');
  return proxied || Response.json(
    { success: false, message: 'The career map API is unavailable. Please try again shortly.' },
    { status: 503 },
  );
}

export async function GET(request: NextRequest) { return forward(request); }
export async function POST(request: NextRequest) { return forward(request); }

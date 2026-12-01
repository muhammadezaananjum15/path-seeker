import { NextRequest } from 'next/server';
import { tryProxyToBackend } from '../../../lib/backendProxy';
import { handleCareerPathDirect } from '../../../lib/directBackend';

export const dynamic = 'force-dynamic';

async function forward(request: NextRequest) {
  const proxied = await tryProxyToBackend(request, 'career-path');
  if (proxied) return proxied;
  return handleCareerPathDirect(request);
}

export async function GET(request: NextRequest) { return forward(request); }
export async function POST(request: NextRequest) { return forward(request); }

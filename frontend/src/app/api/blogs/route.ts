import { NextRequest } from 'next/server';
import { tryProxyToBackend } from '../../../lib/backendProxy';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  return (await tryProxyToBackend(request, `blogs${request.nextUrl.search}`)) || Response.json(
    { success: false, message: 'The blog API is unavailable. Please try again shortly.' },
    { status: 503 },
  );
}

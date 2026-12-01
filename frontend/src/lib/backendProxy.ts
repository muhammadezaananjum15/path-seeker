import { NextRequest } from 'next/server';

export function getBackendBase(): string {
  return (
    process.env.PATHSEEKER_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    (process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:5000/api' : '')
  ).replace(/\/$/, '');
}

/**
 * Proxies a request to the configured Express API if available.
 * Returns null when no external API is configured or unreachable, allowing
 * Next.js route handlers to fall back to the built-in serverless MongoDB handlers.
 */
export async function tryProxyToBackend(request: NextRequest, upstreamPath: string): Promise<Response | null> {
  const base = getBackendBase();
  if (!base) return null;

  try {
    const url = `${base}/${upstreamPath.replace(/^\//, '')}`;
    const headers = new Headers({ Accept: 'application/json' });
    for (const key of ['authorization', 'cookie', 'content-type']) {
      const value = request.headers.get(key);
      if (value) headers.set(key, value);
    }

    const hasBody = !['GET', 'HEAD'].includes(request.method);
    const upstream = await fetch(url, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      cache: 'no-store',
      signal: AbortSignal.timeout(12000),
    });

    const responseHeaders = new Headers({
      'Content-Type': upstream.headers.get('content-type') || 'application/json',
    });
    const cookieHeaders = (upstream.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie?.();
    if (cookieHeaders?.length) {
      for (const value of cookieHeaders) responseHeaders.append('set-cookie', value);
    } else if (upstream.headers.get('set-cookie')) {
      responseHeaders.set('set-cookie', upstream.headers.get('set-cookie')!);
    }

    return new Response(await upstream.arrayBuffer(), {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    return null;
  }
}

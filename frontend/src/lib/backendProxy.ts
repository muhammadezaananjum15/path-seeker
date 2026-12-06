import { NextRequest } from 'next/server';

export function getBackendBase(): string {
  return (
    process.env.PATHSEEKER_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    (process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:5000/api' : '')
  ).replace(/\/$/, '');
}

/** Proxies a request to Express; callers choose the unavailable-service response. */
export async function tryProxyToBackend(request: NextRequest, upstreamPath: string): Promise<Response | null> {
  const base = getBackendBase();
  if (!base) return null;
  const isLocalBackend = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?:\/|$)/i.test(base);
  const isAuthRequest = upstreamPath.replace(/^\//, '').startsWith('auth/');
  const timeoutMs = isAuthRequest ? 35_000 : isLocalBackend ? 20_000 : 10_000;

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
      // A failed proxy request must leave the original body available to the
      // serverless direct handler that runs next.
      body: hasBody ? await request.clone().arrayBuffer() : undefined,
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });

    const responseHeaders = new Headers({
      'Content-Type': upstream.headers.get('content-type') || 'application/json',
    });
    for (const key of ['content-disposition', 'cache-control', 'x-content-type-options']) {
      const value = upstream.headers.get(key);
      if (value) responseHeaders.set(key, value);
    }
    const cookieHeaders = (upstream.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie?.();
    if (cookieHeaders?.length) {
      for (const value of cookieHeaders) responseHeaders.append('set-cookie', value);
    } else if (upstream.headers.get('set-cookie')) {
      responseHeaders.set('set-cookie', upstream.headers.get('set-cookie')!);
    }

    const responseBody = await upstream.arrayBuffer();
    const contentType = upstream.headers.get('content-type') || 'application/json';
    if (isAuthRequest && upstream.status >= 500 && !contentType.toLowerCase().includes('json')) {
      return Response.json({
        success: false,
        message: `The account service returned an internal error (${upstream.status}). Check whether signup completed by trying to sign in with the same email before retrying.`,
      }, { status: upstream.status });
    }
    return new Response(responseBody, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (error) {
    // The upstream may still commit writes after its caller times out. Do not
    // replay a timed-out signup through the direct MongoDB fallback.
    if (error instanceof Error && ['AbortError', 'TimeoutError'].includes(error.name)) {
      return Response.json(
        { success: false, message: 'The account service took too long to respond. Please check whether the account was created, then try again.' },
        { status: 504 },
      );
    }
    return null;
  }
}

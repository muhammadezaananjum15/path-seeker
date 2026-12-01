import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

type ForemVideo = {
  id: number;
  title: string;
  description?: string;
  url: string;
  video?: { url?: string; duration_in_minutes?: number };
  cover_image?: string | null;
  published_at?: string;
  user?: { name?: string; username?: string };
  tag_list?: string[];
};

function backendBase() {
  return (
    process.env.PATHSEEKER_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    (process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:5000/api' : '')
  ).replace(/\/$/, '');
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q') || '';
  const category = request.nextUrl.searchParams.get('category') || 'All';
  const base = backendBase();

  if (base) {
    try {
      const upstream = await fetch(
        `${base}/public-apis/career-videos?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}`,
        {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
          signal: AbortSignal.timeout(9000),
        },
      );
      if (upstream.ok) {
        const data = await upstream.json();
        if (Array.isArray(data.videos) && data.videos.length > 0) {
          return Response.json(data, { headers: { 'Cache-Control': 'private, no-store' } });
        }
      }
    } catch {
      // Fall back to DEV Community feed
    }
  }

  try {
    const response = await fetch('https://dev.to/api/videos?per_page=30', {
      headers: { 'User-Agent': 'PathSeeker Career Guide (https://pathseeker.co)' },
      cache: 'force-cache',
      next: { revalidate: 21600 },
      signal: AbortSignal.timeout(8500),
    });
    if (!response.ok) throw new Error('Video feed unavailable');
    const videos = (await response.json()) as ForemVideo[];
    const matches = videos
      .filter((video) =>
        /career|work|developer|design|artificial intelligence|\bai\b|future|tech|software/i.test(
          `${video.title} ${video.description || ''} ${(video.tag_list || []).join(' ')}`,
        ),
      )
      .slice(0, 12)
      .map((video) => ({
        id: String(video.id),
        title: video.title,
        description: video.description || '',
        url: video.url,
        thumbnail: video.cover_image || undefined,
        channelTitle: video.user?.name || 'DEV Community',
        duration: video.video?.duration_in_minutes ? `${video.video.duration_in_minutes} min` : undefined,
        category: video.tag_list?.[0] || 'Technology',
        tags: video.tag_list || [],
      }));
    return Response.json({ videos: matches, source: 'DEV Community' }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch {
    return Response.json({ videos: [], source: 'DEV Community', message: 'The video feed is temporarily unavailable.' }, { status: 200 });
  }
}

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

export async function GET() {
  try {
    const response = await fetch('https://dev.to/api/videos?per_page=30', {
      headers: { 'User-Agent': 'PathSeeker Career Guide (https://pathseeker.co)' },
      cache: 'force-cache',
      next: { revalidate: 21600 },
      signal: AbortSignal.timeout(8500),
    });
    if (!response.ok) throw new Error('Video feed unavailable');
    const videos = await response.json() as ForemVideo[];
    const matches = videos.filter((video) => /career|work|developer|design|artificial intelligence|\bai\b|future|tech|software/i.test(`${video.title} ${video.description || ''} ${(video.tag_list || []).join(' ')}`)).slice(0, 12);
    return Response.json({ videos: matches, source: 'DEV Community' }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch {
    return Response.json({ videos: [], source: 'DEV Community', message: 'The video feed is temporarily unavailable.' }, { status: 200 });
  }
}

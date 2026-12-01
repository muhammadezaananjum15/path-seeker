import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

function backendBase() {
  return (
    process.env.PATHSEEKER_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    (process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:5000/api' : '')
  ).replace(/\/$/, '');
}

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get('type') === 'repos' ? 'repos' : 'blogs';
  const topic = request.nextUrl.searchParams.get('topic') || 'all';
  const base = backendBase();

  if (base) {
    try {
      const endpoint = type === 'repos' ? 'trending-repos' : 'hot-blogs';
      const upstream = await fetch(`${base}/public-apis/${endpoint}?topic=${encodeURIComponent(topic)}`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
      });
      if (upstream.ok) {
        const data = await upstream.json();
        return Response.json(data, { headers: { 'Cache-Control': 'private, no-store' } });
      }
    } catch {
      // Fall through to direct public fetch
    }
  }

  if (type === 'repos') {
    try {
      const since = new Date(Date.now() - 45 * 86400 * 1000).toISOString().slice(0, 10);
      const qMap: Record<string, string> = {
        all: 'stars:>1000',
        ai: 'topic:ai OR topic:llm stars:>500',
        web: 'topic:nextjs OR topic:typescript stars:>1000',
        devtools: 'topic:developer-tools OR topic:cli stars:>800',
        data: 'topic:machine-learning OR topic:data-science stars:>800',
      };
      const q = `${qMap[topic] || qMap.all} pushed:>=${since}`;
      const gh = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=9`, {
        headers: { 'User-Agent': 'PathSeeker-Career-Guide', Accept: 'application/vnd.github+json' },
        signal: AbortSignal.timeout(7000),
      });
      if (gh.ok) {
        const json = (await gh.json()) as { items?: Array<Record<string, unknown>> };
        const repos = (json.items || []).map((repo) => ({
          id: repo.id,
          name: repo.name,
          fullName: repo.full_name,
          description: repo.description || 'Open-source project trending with developers.',
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          language: repo.language || 'Multi',
          topics: Array.isArray(repo.topics) ? repo.topics.slice(0, 4) : [],
          url: repo.html_url,
        }));
        return Response.json({ success: true, source: 'github', topic, repos });
      }
    } catch {
      // Fallback below
    }
    return Response.json({
      success: true,
      source: 'curated',
      topic,
      repos: [
        { id: 1, name: 'ai', fullName: 'vercel/ai', description: 'The AI Toolkit for TypeScript.', stars: 14800, forks: 2200, language: 'TypeScript', topics: ['ai', 'typescript', 'nextjs'], url: 'https://github.com/vercel/ai' },
        { id: 2, name: 'langgraph', fullName: 'langchain-ai/langgraph', description: 'Build resilient language agents as graphs.', stars: 12400, forks: 1950, language: 'Python', topics: ['agents', 'llm', 'python'], url: 'https://github.com/langchain-ai/langgraph' },
        { id: 3, name: 'ui', fullName: 'shadcn-ui/ui', description: 'Accessible, customizable React & Tailwind components.', stars: 84500, forks: 5700, language: 'TypeScript', topics: ['react', 'tailwind', 'ui'], url: 'https://github.com/shadcn-ui/ui' },
      ],
    });
  }

  try {
    const devTag = topic === 'all' ? 'ai' : topic === 'web' ? 'webdev' : topic;
    const dev = await fetch(`https://dev.to/api/articles?tag=${encodeURIComponent(devTag)}&top=7&per_page=8`, {
      headers: { 'User-Agent': 'PathSeeker Career Guide' },
      signal: AbortSignal.timeout(7000),
    });
    if (dev.ok) {
      const articles = (await dev.json()) as Array<{ id: number; title: string; url: string; description?: string; published_at?: string; tag_list?: string[]; user?: { name?: string } }>;
      return Response.json({
        success: true,
        source: 'devto',
        topic,
        blogs: articles.map((a) => ({
          id: a.id,
          title: a.title,
          url: a.url,
          snippet: a.description || 'Community deep-dive.',
          source: a.user?.name || 'DEV Community',
          tag: (a.tag_list?.[0] || devTag).toUpperCase(),
          publishedAt: a.published_at,
        })),
      });
    }
  } catch {
    // Fallback below
  }

  return Response.json({
    success: true,
    source: 'curated',
    topic,
    blogs: [
      { id: 'hot-1', title: 'AI Agents in Production: What Engineering Teams Actually Build', url: 'https://dev.to/t/ai', snippet: 'Combining tool-calling, evals, and human-in-the-loop review.', source: 'AI Engineering', tag: 'AI' },
      { id: 'hot-2', title: 'Full-Stack TypeScript & Next.js App Router Patterns', url: 'https://nextjs.org/blog', snippet: 'Server Components and clean API boundaries at scale.', source: 'Web Architecture', tag: 'NEXT.JS' },
    ],
  });
}

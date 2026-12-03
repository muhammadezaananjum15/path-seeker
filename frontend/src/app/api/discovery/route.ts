import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

const CURATED_REPOS = [
  { id: 'curated-mcp', name: 'servers', fullName: 'modelcontextprotocol/servers', description: 'Official MCP servers for connecting AI assistants to tools and data.', stars: undefined, forks: undefined, language: 'TypeScript', topics: ['mcp', 'agents', 'tools'], url: 'https://github.com/modelcontextprotocol/servers' },
  { id: 'curated-langchain', name: 'langchain', fullName: 'langchain-ai/langchain', description: 'Frameworks for building applications powered by language models and agents.', stars: undefined, forks: undefined, language: 'Python', topics: ['llm', 'agents', 'ai'], url: 'https://github.com/langchain-ai/langchain' },
  { id: 'curated-autogen', name: 'autogen', fullName: 'microsoft/autogen', description: 'A framework for building multi-agent AI applications.', stars: undefined, forks: undefined, language: 'Python', topics: ['agents', 'multi-agent', 'llm'], url: 'https://github.com/microsoft/autogen' },
  { id: 'curated-openai', name: 'openai-cookbook', fullName: 'openai/openai-cookbook', description: 'Examples and guides for using OpenAI APIs in practical applications.', stars: undefined, forks: undefined, language: 'Jupyter Notebook', topics: ['api', 'ai', 'examples'], url: 'https://github.com/openai/openai-cookbook' },
  { id: 'curated-elevenlabs', name: 'elevenlabs-python', fullName: 'elevenlabs/elevenlabs-python', description: 'Python SDK and examples for text-to-speech and voice AI applications.', stars: undefined, forks: undefined, language: 'Python', topics: ['voice', 'text-to-speech', 'api'], url: 'https://github.com/elevenlabs/elevenlabs-python' },
  { id: 'curated-comfyui', name: 'ComfyUI', fullName: 'comfyanonymous/ComfyUI', description: 'A node-based interface for creating generative media workflows.', stars: undefined, forks: undefined, language: 'Python', topics: ['content-creation', 'generative-ai', 'image'], url: 'https://github.com/comfyanonymous/ComfyUI' },
  { id: 'curated-crew', name: 'crewAI', fullName: 'crewAIInc/crewAI', description: 'Framework for orchestrating role-playing autonomous AI agents.', stars: undefined, forks: undefined, language: 'Python', topics: ['agents', 'automation', 'llm'], url: 'https://github.com/crewAIInc/crewAI' },
  { id: 'curated-n8n', name: 'n8n', fullName: 'n8n-io/n8n', description: 'Workflow automation with integrations for APIs, agents, and content pipelines.', stars: undefined, forks: undefined, language: 'TypeScript', topics: ['automation', 'api', 'workflows'], url: 'https://github.com/n8n-io/n8n' },
  { id: 'curated-antigravity', name: 'antigravity', fullName: 'github.com/topics/antigravity', description: 'Explore current community projects tagged for Antigravity and agent workflows.', stars: undefined, forks: undefined, language: 'Open Source', topics: ['antigravity', 'agents'], url: 'https://github.com/topics/antigravity' },
];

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
          description: repo.description || '',
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          language: repo.language || 'Multi',
          topics: Array.isArray(repo.topics) ? repo.topics.slice(0, 4) : [],
          url: repo.html_url,
        }));
        if (repos.length) return Response.json({ success: true, source: 'github', topic, repos });
      }
    } catch {
      // Fallback below
    }
    return Response.json({ success: true, source: 'curated', topic, repos: CURATED_REPOS, message: 'Live GitHub data is temporarily unavailable; showing popular project starting points.' });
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

  return Response.json({ success: false, source: 'unavailable', topic, blogs: [], message: 'Live articles are temporarily unavailable. Try again shortly.' });
}

import axios from 'axios';
import { getCache, setCache } from '../utils/cache.js';
import { YOUTUBE_VIDEO_DATASET } from '../utils/videoData.js';

const CURATED_HOT_BLOGS = [
  {
    id: 'hot-1',
    title: 'AI Agents in Production: What Engineering Teams Actually Build in 2026',
    url: 'https://dev.to/t/ai',
    snippet: 'How teams combine tool-calling, evaluation harnesses, and human-in-the-loop review to ship reliable AI workflows.',
    source: 'AI Engineering',
    tag: 'AI Agents',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'hot-2',
    title: 'Full-Stack TypeScript & Next.js App Router: Patterns That Scale',
    url: 'https://nextjs.org/blog',
    snippet: 'Server Actions, streaming RSCs, and clean API boundaries for modern full-stack product teams.',
    source: 'Web Architecture',
    tag: 'Next.js',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'hot-3',
    title: 'System Design for Junior-to-Mid Engineers: Queues, Caching & Rate Limits',
    url: 'https://dev.to/t/architecture',
    snippet: 'Practical trade-offs behind Redis caching, idempotent webhooks, and resilient database schemas.',
    source: 'System Design',
    tag: 'Backend',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'hot-4',
    title: 'How Hiring Managers Evaluate GitHub Portfolios in the AI Era',
    url: 'https://dev.to/t/career',
    snippet: 'Why clear READMEs, tests, architecture notes, and small deployed demos beat 20 cloned tutorials.',
    source: 'Career Strategy',
    tag: 'Careers',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'hot-5',
    title: 'Vector Search, RAG & Hybrid Retrieval: Choosing the Right Stack',
    url: 'https://dev.to/t/machinelearning',
    snippet: 'Comparing embeddings, BM25 keyword search, and rerankers for fast, accurate knowledge retrieval.',
    source: 'Data & AI',
    tag: 'RAG',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'hot-6',
    title: 'Zero-Trust Cloud & API Security Checklist for Modern Web Apps',
    url: 'https://owasp.org',
    snippet: 'JWT rotation, strict CORS, input validation, and secrets hygiene every developer should automate.',
    source: 'Security',
    tag: 'Security',
    publishedAt: new Date().toISOString(),
  },
];

const CURATED_TRENDING_REPOS = [
  {
    id: 101,
    name: 'ai',
    fullName: 'vercel/ai',
    description: 'The AI Toolkit for TypeScript. Build AI-powered applications with React, Next.js, Vue, Svelte, and Node.js.',
    stars: 14800,
    forks: 2200,
    language: 'TypeScript',
    topics: ['ai', 'typescript', 'nextjs', 'streaming'],
    url: 'https://github.com/vercel/ai',
  },
  {
    id: 102,
    name: 'langgraph',
    fullName: 'langchain-ai/langgraph',
    description: 'Build resilient language agents as graphs with stateful multi-actor workflows.',
    stars: 12400,
    forks: 1950,
    language: 'Python',
    topics: ['agents', 'llm', 'python', 'workflows'],
    url: 'https://github.com/langchain-ai/langgraph',
  },
  {
    id: 103,
    name: 'ui',
    fullName: 'shadcn-ui/ui',
    description: 'A set of beautifully-designed, accessible components and a code distribution platform.',
    stars: 84500,
    forks: 5700,
    language: 'TypeScript',
    topics: ['react', 'tailwind', 'design-system', 'components'],
    url: 'https://github.com/shadcn-ui/ui',
  },
  {
    id: 104,
    name: 'uv',
    fullName: 'astral-sh/uv',
    description: 'An extremely fast Python package and project manager, written in Rust.',
    stars: 46200,
    forks: 1350,
    language: 'Rust',
    topics: ['python', 'devtools', 'packaging', 'rust'],
    url: 'https://github.com/astral-sh/uv',
  },
  {
    id: 105,
    name: 'open-webui',
    fullName: 'open-webui/open-webui',
    description: 'User-friendly AI Interface supporting Ollama, OpenAI-compatible APIs, and RAG.',
    stars: 86000,
    forks: 10400,
    language: 'Svelte',
    topics: ['ai', 'llm', 'self-hosted', 'rag'],
    url: 'https://github.com/open-webui/open-webui',
  },
  {
    id: 106,
    name: 'n8n',
    fullName: 'n8n-io/n8n',
    description: 'Fair-code workflow automation platform with native AI capabilities and 400+ integrations.',
    stars: 72000,
    forks: 18900,
    language: 'TypeScript',
    topics: ['automation', 'ai-agents', 'workflows', 'devtools'],
    url: 'https://github.com/n8n-io/n8n',
  },
];

const TOPIC_QUERY_MAP = {
  all: 'AI software engineering career trends 2026',
  ai: 'artificial intelligence LLM agents engineering blog 2026',
  web: 'Next.js TypeScript full stack web architecture trends',
  careers: 'tech career growth developer portfolio hiring trends',
  data: 'data engineering machine learning MLOps trends',
};

const GITHUB_TOPIC_QUERY = {
  all: 'stars:>1000',
  ai: 'topic:ai OR topic:llm OR topic:agents stars:>500',
  web: 'topic:nextjs OR topic:typescript OR topic:react stars:>1000',
  devtools: 'topic:developer-tools OR topic:cli OR topic:automation stars:>800',
  data: 'topic:machine-learning OR topic:data-science stars:>800',
};

export async function getHotTopicBlogs(topic = 'all') {
  const normalizedTopic = TOPIC_QUERY_MAP[topic] ? topic : 'all';
  const cacheKey = `discovery_hot_blogs_${normalizedTopic}`;
  const cached = getCache(cacheKey);
  if (cached) return cached;

  const query = TOPIC_QUERY_MAP[normalizedTopic];
  const tavilyKey = process.env.TAVILY_API_KEY?.trim();

  if (tavilyKey && !tavilyKey.includes('your_')) {
    try {
      const response = await axios.post(
        'https://api.tavily.com/search',
        {
          api_key: tavilyKey,
          query,
          search_depth: 'basic',
          max_results: 8,
          include_answer: false,
        },
        { timeout: 7000 },
      );

      const items = (response.data?.results || []).map((item, idx) => ({
        id: `tavily-${idx}-${Date.now()}`,
        title: item.title,
        url: item.url,
        snippet: item.content?.slice(0, 220) || 'Trending industry analysis and technical insights.',
        source: (() => {
          try {
            return new URL(item.url).hostname.replace(/^www\./, '');
          } catch {
            return 'Web';
          }
        })(),
        tag: normalizedTopic === 'all' ? 'Hot Topic' : normalizedTopic.toUpperCase(),
        publishedAt: new Date().toISOString(),
      }));

      if (items.length > 0) {
        const payload = { success: true, source: 'tavily', topic: normalizedTopic, blogs: items };
        setCache(cacheKey, payload, 1800);
        return payload;
      }
    } catch {
      // Fall through to Google / DEV.to / curated
    }
  }

  const googleKey = process.env.GOOGLE_SEARCH_API_KEY?.trim();
  const googleCx = process.env.GOOGLE_SEARCH_CX?.trim();
  if (googleKey && googleCx && !googleKey.includes('your_')) {
    try {
      const gRes = await axios.get('https://www.googleapis.com/customsearch/v1', {
        params: { key: googleKey, cx: googleCx, q: query, num: 8 },
        timeout: 6000,
      });
      const items = (gRes.data?.items || []).map((item, idx) => ({
        id: `gsearch-${idx}`,
        title: item.title,
        url: item.link,
        snippet: item.snippet,
        source: item.displayLink || 'Google Search',
        tag: normalizedTopic === 'all' ? 'Trending' : normalizedTopic.toUpperCase(),
        publishedAt: new Date().toISOString(),
      }));
      if (items.length > 0) {
        const payload = { success: true, source: 'google-search', topic: normalizedTopic, blogs: items };
        setCache(cacheKey, payload, 1800);
        return payload;
      }
    } catch {
      // Fall through to DEV.to
    }
  }

  try {
    const devTag = normalizedTopic === 'all' ? 'ai' : normalizedTopic === 'web' ? 'webdev' : normalizedTopic;
    const devRes = await axios.get(`https://dev.to/api/articles?tag=${encodeURIComponent(devTag)}&top=7&per_page=8`, {
      timeout: 5000,
    });
    const items = (devRes.data || []).map((art) => ({
      id: art.id,
      title: art.title,
      url: art.url,
      snippet: art.description || 'Community deep-dive and practical guide.',
      source: art.user?.name || 'DEV Community',
      tag: (art.tag_list?.[0] || devTag).toUpperCase(),
      publishedAt: art.published_at,
    }));
    if (items.length > 0) {
      const payload = { success: true, source: 'devto', topic: normalizedTopic, blogs: items };
      setCache(cacheKey, payload, 1800);
      return payload;
    }
  } catch {
    // Fall through to curated
  }

  return { success: true, source: 'curated', topic: normalizedTopic, blogs: CURATED_HOT_BLOGS };
}

export async function getTrendingGithubRepos(topic = 'all') {
  const normalizedTopic = GITHUB_TOPIC_QUERY[topic] ? topic : 'all';
  const cacheKey = `discovery_github_${normalizedTopic}`;
  const cached = getCache(cacheKey);
  if (cached) return cached;

  const since = new Date(Date.now() - 45 * 86400 * 1000).toISOString().slice(0, 10);
  const query = `${GITHUB_TOPIC_QUERY[normalizedTopic]} pushed:>=${since}`;

  try {
    const response = await axios.get('https://api.github.com/search/repositories', {
      params: { q: query, sort: 'stars', order: 'desc', per_page: 9 },
      headers: {
        'User-Agent': 'PathSeeker-Career-Guide',
        Accept: 'application/vnd.github+json',
      },
      timeout: 6000,
    });

    const repos = (response.data?.items || []).map((repo) => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      description: repo.description || 'Open-source project trending with developers.',
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      language: repo.language || 'Multi',
      topics: (repo.topics || []).slice(0, 4),
      url: repo.html_url,
    }));

    if (repos.length > 0) {
      const payload = { success: true, source: 'github', topic: normalizedTopic, repos };
      setCache(cacheKey, payload, 3600);
      return payload;
    }
  } catch {
    // Fallback below
  }

  return { success: true, source: 'curated', topic: normalizedTopic, repos: CURATED_TRENDING_REPOS };
}

export async function getCareerVideos(query = '', category = 'All') {
  const cacheKey = `discovery_videos_${query.toLowerCase().trim()}_${category}`;
  const cached = getCache(cacheKey);
  if (cached) return cached;

  const youtubeKey = process.env.YOUTUBE_API_KEY?.trim();
  const curated = YOUTUBE_VIDEO_DATASET
    .filter((v) => !category || category === 'All' || v.category?.toLowerCase().includes(category.toLowerCase()))
    .filter((v) => !query.trim() || `${v.title} ${v.description} ${(v.tags || []).join(' ')}`.toLowerCase().includes(query.trim().toLowerCase()))
    .slice(0, 12)
    .map((v) => ({
      id: v.youtubeVideoId,
      title: v.title,
      description: v.description,
      url: `https://www.youtube.com/watch?v=${v.youtubeVideoId}`,
      thumbnail: `https://i.ytimg.com/vi/${v.youtubeVideoId}/hqdefault.jpg`,
      channelTitle: v.channelTitle,
      duration: v.duration,
      category: v.category,
      tags: v.tags || [],
    }));

  if (youtubeKey && youtubeKey.length > 20 && !youtubeKey.includes('your_')) {
    try {
      const searchQ = query.trim()
        ? `${query.trim()} tech career guide`
        : category !== 'All'
          ? `${category} career roadmap 2026`
          : 'software engineering AI career advice 2026';

      const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
        params: {
          part: 'snippet',
          maxResults: 9,
          q: searchQ,
          type: 'video',
          key: youtubeKey,
          relevanceLanguage: 'en',
          safeSearch: 'moderate',
        },
        timeout: 6000,
      });

      const liveVideos = (response.data?.items || [])
        .filter((item) => item.id?.videoId)
        .map((item) => ({
          id: item.id.videoId,
          title: item.snippet?.title || 'Career Video',
          description: item.snippet?.description?.slice(0, 160) || '',
          url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
          thumbnail: item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.medium?.url,
          channelTitle: item.snippet?.channelTitle || 'YouTube',
          category: category !== 'All' ? category : 'Career Guidance',
          tags: ['YouTube', 'Career'],
        }));

      if (liveVideos.length > 0) {
        const merged = [...liveVideos, ...curated.filter((c) => !liveVideos.some((l) => l.id === c.id))].slice(0, 12);
        const payload = { success: true, source: 'youtube', videos: merged };
        setCache(cacheKey, payload, 3600);
        return payload;
      }
    } catch {
      // Fallback to curated
    }
  }

  return { success: true, source: 'curated', videos: curated };
}

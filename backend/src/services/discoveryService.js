import axios from 'axios';
import { getCache, setCache } from '../utils/cache.js';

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

const CURATED_REPOS = [
  { id: 'curated-mcp', name: 'servers', fullName: 'modelcontextprotocol/servers', description: 'Official MCP servers for connecting AI assistants to tools and data.', language: 'TypeScript', topics: ['mcp', 'agents', 'tools'], url: 'https://github.com/modelcontextprotocol/servers' },
  { id: 'curated-langchain', name: 'langchain', fullName: 'langchain-ai/langchain', description: 'Frameworks for building applications powered by language models and agents.', language: 'Python', topics: ['llm', 'agents', 'ai'], url: 'https://github.com/langchain-ai/langchain' },
  { id: 'curated-autogen', name: 'autogen', fullName: 'microsoft/autogen', description: 'A framework for building multi-agent AI applications.', language: 'Python', topics: ['agents', 'multi-agent', 'llm'], url: 'https://github.com/microsoft/autogen' },
  { id: 'curated-openai', name: 'openai-cookbook', fullName: 'openai/openai-cookbook', description: 'Examples and guides for using OpenAI APIs in practical applications.', language: 'Jupyter Notebook', topics: ['api', 'ai', 'examples'], url: 'https://github.com/openai/openai-cookbook' },
  { id: 'curated-elevenlabs', name: 'elevenlabs-python', fullName: 'elevenlabs/elevenlabs-python', description: 'Python SDK and examples for text-to-speech and voice AI applications.', language: 'Python', topics: ['voice', 'text-to-speech', 'api'], url: 'https://github.com/elevenlabs/elevenlabs-python' },
  { id: 'curated-comfyui', name: 'ComfyUI', fullName: 'comfyanonymous/ComfyUI', description: 'A node-based interface for creating generative media workflows.', language: 'Python', topics: ['content-creation', 'generative-ai', 'image'], url: 'https://github.com/comfyanonymous/ComfyUI' },
  { id: 'curated-crew', name: 'crewAI', fullName: 'crewAIInc/crewAI', description: 'Framework for orchestrating role-playing autonomous AI agents.', language: 'Python', topics: ['agents', 'automation', 'llm'], url: 'https://github.com/crewAIInc/crewAI' },
  { id: 'curated-n8n', name: 'n8n', fullName: 'n8n-io/n8n', description: 'Workflow automation with integrations for APIs, agents, and content pipelines.', language: 'TypeScript', topics: ['automation', 'api', 'workflows'], url: 'https://github.com/n8n-io/n8n' },
  { id: 'curated-antigravity', name: 'antigravity', fullName: 'github.com/topics/antigravity', description: 'Explore current community projects tagged for Antigravity and agent workflows.', language: 'Open Source', topics: ['antigravity', 'agents'], url: 'https://github.com/topics/antigravity' },
];

export async function getHotTopicBlogs(topic = 'all') {
  const normalizedTopic = Object.hasOwn(TOPIC_QUERY_MAP, topic) ? topic : 'all';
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
        snippet: item.content?.slice(0, 220) || '',
        source: (() => {
          try {
            return new URL(item.url).hostname.replace(/^www\./, '');
          } catch {
            return 'Web';
          }
        })(),
        tag: normalizedTopic === 'all' ? 'Hot Topic' : normalizedTopic.toUpperCase(),
        publishedAt: item.published_date || null,
      }));

      if (items.length > 0) {
        const payload = { success: true, source: 'tavily', topic: normalizedTopic, blogs: items };
        setCache(cacheKey, payload, 1800);
        return payload;
      }
    } catch {
      // Try the next configured source when this provider is unavailable.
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
        publishedAt: item.pagemap?.metatags?.[0]?.['article:published_time'] || null,
      }));
      if (items.length > 0) {
        const payload = { success: true, source: 'google-search', topic: normalizedTopic, blogs: items };
        setCache(cacheKey, payload, 1800);
        return payload;
      }
    } catch {
      // Try the public community feed when configured search is unavailable.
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
      snippet: art.description || '',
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
    // Return an explicit unavailable state below.
  }

  return {
    success: false,
    source: 'unavailable',
    topic: normalizedTopic,
    blogs: [],
    message: 'Live article sources are unavailable right now.',
  };
}

export async function getTrendingGithubRepos(topic = 'all') {
  const normalizedTopic = Object.hasOwn(GITHUB_TOPIC_QUERY, topic) ? topic : 'all';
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
      description: repo.description || '',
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
      // Return an explicit unavailable state below.
  }

  return {
    success: true,
    source: 'curated',
    topic: normalizedTopic,
    repos: CURATED_REPOS,
    message: 'Live GitHub data is temporarily unavailable; showing popular project starting points.',
  };
}

export async function getCareerVideos(query = '', category = 'All') {
  const safeQuery = typeof query === 'string' ? query.trim().slice(0, 100) : '';
  const categories = new Set(['All', 'Software Development', 'AI & Data', 'Cloud & DevOps', 'Design & Product', 'Career Growth']);
  const safeCategory = categories.has(category) ? category : 'All';
  const cacheKey = `discovery_videos_${safeQuery.toLowerCase()}_${safeCategory}`;
  const cached = getCache(cacheKey);
  if (cached) return cached;

  const youtubeKey = process.env.YOUTUBE_API_KEY?.trim();
  if (youtubeKey && youtubeKey.length > 20 && !youtubeKey.includes('your_')) {
    try {
      const searchQ = safeQuery
        ? `${safeQuery} tech career guide`
        : safeCategory !== 'All'
          ? `${safeCategory} career roadmap`
          : 'software engineering AI career advice';
      const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
        params: {
          part: 'snippet',
          maxResults: 12,
          q: searchQ,
          type: 'video',
          key: youtubeKey,
          relevanceLanguage: 'en',
          safeSearch: 'moderate',
          order: 'date',
        },
        timeout: 6000,
      });
      const videos = (response.data?.items || []).filter((item) => item.id?.videoId).map((item) => ({
        id: item.id.videoId,
        title: item.snippet?.title || 'Career video',
        description: item.snippet?.description?.slice(0, 240) || '',
        url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
        thumbnail: item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.medium?.url,
        channelTitle: item.snippet?.channelTitle || 'YouTube',
          category: safeCategory !== 'All' ? safeCategory : 'Career guidance',
        tags: ['YouTube', 'Career'],
        publishedAt: item.snippet?.publishedAt,
      }));
      if (videos.length) {
        const payload = { success: true, source: 'youtube', videos };
        setCache(cacheKey, payload, 1800);
        return payload;
      }
    } catch {
      // Continue to the public community feed when YouTube is unavailable.
    }
  }

  try {
    const response = await axios.get('https://dev.to/api/videos?per_page=30', { timeout: 6000 });
    const queryText = `${safeQuery} ${safeCategory === 'All' ? '' : safeCategory}`.trim().toLowerCase();
    const videos = (response.data || [])
      .filter((video) => {
        const text = `${video.title || ''} ${video.description || ''} ${(video.tag_list || []).join(' ')}`.toLowerCase();
        const terms = queryText.split(/\s+/).filter((term) => term.length > 2);
        return (!queryText || terms.some((term) => text.includes(term))) &&
          /career|work|developer|design|artificial intelligence|\bai\b|future|tech|software|cloud|data/i.test(text);
      })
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
        publishedAt: video.published_at,
      }));
    if (videos.length) {
      const payload = { success: true, source: 'devto', videos };
      setCache(cacheKey, payload, 1800);
      return payload;
    }
  } catch {
    // Return a clear unavailable state instead of presenting stale video links as current.
  }

  return { success: false, source: 'unavailable', videos: [], message: 'Live career videos are unavailable right now.' };
}

import { NextRequest } from 'next/server';
import { PATHS, PATH_ROLES, PATH_TAGS, PathKey } from '../../../lib/assessment';

export const dynamic = 'force-dynamic';

type RemotiveJob = {
  id: number;
  url: string;
  title: string;
  company_name: string;
  category: string;
  job_type: string;
  candidate_required_location?: string;
  salary?: string;
  publication_date?: string;
  tags?: string[];
  description?: string;
};

type ForemArticle = {
  id: number;
  title: string;
  description?: string;
  url: string;
  cover_image?: string | null;
  published_at?: string;
  reading_time_minutes?: number;
  tag_list?: string[];
  user?: { name?: string; username?: string; profile_image_90?: string };
};

const keys = Object.keys(PATHS) as PathKey[];

function getPriorities(value: string | null): PathKey[] {
  if (!value) return ['research', 'creative', 'people'];
  return value.split(',').filter((item): item is PathKey => keys.includes(item as PathKey)).slice(0, 3);
}

function roleScore(job: RemotiveJob, priorities: PathKey[]) {
  const text = [job.title, job.category, job.tags?.join(' ')].join(' ').toLowerCase();
  const relatedTerms: Record<PathKey, string[]> = {
    handsOn: ['developer', 'engineer', 'software', 'cloud', 'security', 'qa', 'technical', 'frontend', 'back-end', 'backend'],
    research: ['data', 'analyst', 'research', 'machine learning', 'ai', 'analytics', 'science', 'intelligence'],
    creative: ['design', 'ux', 'content', 'writer', 'creative', 'marketing', 'product designer'],
    people: ['customer success', 'support', 'education', 'learning', 'community', 'account manager', 'people'],
    enterprise: ['product manager', 'project manager', 'business', 'solutions', 'operations', 'marketing', 'strategy', 'growth'],
    systems: ['qa', 'quality', 'security', 'operations', 'automation', 'compliance', 'project coordinator', 'devops', 'support'],
  };
  return priorities.reduce((score, key) => score + PATH_ROLES[key].reduce((total, phrase) => total + (text.includes(phrase.toLowerCase()) ? 2 : 0), 0) + relatedTerms[key].reduce((total, phrase) => total + (text.includes(phrase) ? 1 : 0), 0), 0);
}

function articleScore(article: ForemArticle, priorities: PathKey[]) {
  const text = `${article.title} ${article.description || ''} ${(article.tag_list || []).join(' ')}`.toLowerCase();
  const terms: Record<PathKey, string[]> = {
    handsOn: ['software', 'developer', 'engineering', 'build', 'career'],
    research: ['ai', 'data', 'research', 'machine learning', 'career'],
    creative: ['design', 'ux', 'creative', 'product', 'career'],
    people: ['people', 'education', 'team', 'learning', 'career'],
    enterprise: ['product', 'business', 'leadership', 'startup', 'career'],
    systems: ['workflow', 'productivity', 'systems', 'process', 'career'],
  };
  return priorities.reduce((score, key) => score + terms[key].reduce((total, term) => total + (text.includes(term) ? 1 : 0), 0), 0);
}

async function cachedJson<T>(url: string, fallback: T, headers?: HeadersInit): Promise<T> {
  try {
    const response = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(8500),
      cache: 'force-cache',
      next: { revalidate: 21600 },
    });
    if (!response.ok) return fallback;
    return await response.json() as T;
  } catch {
    return fallback;
  }
}

export async function GET(request: NextRequest) {
  const priorities = getPriorities(request.nextUrl.searchParams.get('priorities'));
  const tags = [...new Set(priorities.flatMap((key) => PATH_TAGS[key]))].slice(0, 6);
  const articleUrl = new URL('https://dev.to/api/articles');
  articleUrl.searchParams.set('tags', tags.join(','));
  articleUrl.searchParams.set('per_page', '30');
  articleUrl.searchParams.set('top', '365');

  const jobsUrl = new URL('https://remotive.com/api/remote-jobs');
  jobsUrl.searchParams.set('limit', '250');

  const [jobsData, articleData] = await Promise.all([
    cachedJson<{ jobs?: RemotiveJob[] }>(jobsUrl.toString(), { jobs: [] }),
    cachedJson<ForemArticle[]>(articleUrl.toString(), [], { 'User-Agent': 'PathSeeker Career Guide (https://pathseeker.co)' }),
  ]);

  const jobs = (jobsData.jobs || [])
    .map((job) => ({ ...job, match: roleScore(job, priorities) }))
    .filter((job) => job.match > 0)
    .sort((a, b) => b.match - a.match)
    .slice(0, 6)
    .map(({ description: _description, ...job }) => job);

  const articles = articleData
    .map((article) => ({ ...article, match: articleScore(article, priorities) }))
    .sort((a, b) => b.match - a.match)
    .slice(0, 6);

  return Response.json({
    priorities: priorities.map((key) => ({ key, ...PATHS[key] })),
    articles,
    jobs,
    sources: { articles: 'DEV Community', jobs: 'Remotive' },
  }, { headers: { 'Cache-Control': 'private, no-store' } });
}

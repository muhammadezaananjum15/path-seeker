'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PATHS, PathKey } from '../../lib/assessment';

type Article = { id: number; title: string; description?: string; url: string; cover_image?: string | null; published_at?: string; reading_time_minutes?: number; tag_list?: string[]; user?: { name?: string } };
type Job = { id: number; title: string; company_name: string; category: string; job_type: string; candidate_required_location?: string; salary?: string; url: string; publication_date?: string; tags?: string[]; match: number };
type Feed = { articles: Article[]; jobs: Job[]; message?: string };

const defaultPriorities: PathKey[] = ['research', 'creative', 'people'];

export function Recommendations({ priorities = defaultPriorities, show = 'both', compact = false }: { priorities?: PathKey[]; show?: 'both' | 'articles' | 'jobs'; compact?: boolean }) {
  const [feed, setFeed] = useState<Feed>({ articles: [], jobs: [] });
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setFailed(false);
    fetch(`/api/recommendations?priorities=${priorities.join(',')}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('The recommendations could not load.');
        return response.json() as Promise<Feed>;
      })
      .then((data) => setFeed(data))
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === 'AbortError') return;
        setFailed(true);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [priorities.join(',')]);

  const articles = show !== 'jobs';
  const jobs = show !== 'articles';

  return <div className={`recommendations ${compact ? 'is-compact' : ''}`}>
    {articles && <section className="recommendation-column" aria-labelledby="recommended-reading-title"><div className="feed-heading"><span className="eyebrow">READING THAT MEETS YOU HERE</span><span className="feed-source">DEV COMMUNITY / LIVE</span></div><h2 id="recommended-reading-title">Ideas worth<br /><span>keeping.</span></h2>{loading ? <p className="feed-status">Finding useful perspectives…</p> : failed ? <p className="feed-status">The article feed is taking a pause. Explore the PathSeeker field notes instead.</p> : feed.articles.length ? <div className="feed-list">{feed.articles.slice(0, compact ? 3 : 5).map((article, index) => <a className={`feed-row ${article.cover_image ? 'with-image' : ''}`} key={article.id} href={article.url} target="_blank" rel="noreferrer"><span className="feed-num">{String(index + 1).padStart(2, '0')}</span>{article.cover_image && <span className="feed-image"><img src={article.cover_image} alt="" loading="lazy" /></span>}<span className="feed-main"><strong>{article.title}</strong><small>{article.user?.name || 'DEV Community'} · {article.reading_time_minutes || 5} MIN READ</small></span><span className="feed-arrow">↗</span></a>)}</div> : <div className="feed-empty"><p>No recent posts matched those interests.</p><Link href="/blogs">Read PathSeeker field notes ↗</Link></div>}</section>}
    {jobs && <section className="recommendation-column" aria-labelledby="recommended-work-title"><div className="feed-heading"><span className="eyebrow">OPEN ROLES TO EXPLORE</span><span className="feed-source">REMOTIVE / LIVE</span></div><h2 id="recommended-work-title">Work with<br /><span>room to grow.</span></h2>{loading ? <p className="feed-status">Looking for related roles…</p> : failed ? <p className="feed-status">The job feed is taking a pause. Try again in a little while.</p> : feed.jobs.length ? <div className="feed-list">{feed.jobs.slice(0, compact ? 3 : 5).map((job, index) => <a className="feed-row job-row" key={job.id} href={job.url} target="_blank" rel="noreferrer"><span className="feed-num">{String(index + 1).padStart(2, '0')}</span><span className="feed-main"><strong>{job.title}</strong><small>{job.company_name} · {job.candidate_required_location || 'Remote'}{job.salary ? ` · ${job.salary}` : ''}</small></span><span className="feed-arrow">↗</span></a>)}</div> : <div className="feed-empty"><p>No closely related roles in the latest snapshot.</p><a href="https://remotive.com/remote-jobs/software-dev" target="_blank" rel="noreferrer">Browse software roles at Remotive ↗</a></div>}<p className="source-note">Remote roles from Remotive. Listings can be delayed; open the original post for current details.</p></section>}
    {!compact && priorities.length > 0 && <p className="recommendation-context">Picked from your top themes: {priorities.map((key) => PATHS[key].short).join(' · ')}.</p>}
  </div>;
}

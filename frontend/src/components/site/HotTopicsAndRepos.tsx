'use client';

import { useEffect, useState } from 'react';
import { GitFork, Star } from 'lucide-react';

type HotBlog = {
  id: string | number;
  title: string;
  url: string;
  snippet?: string;
  source?: string;
  tag?: string;
};

type TrendingRepo = {
  id: number | string;
  name: string;
  fullName: string;
  description: string;
  stars?: number;
  forks?: number;
  language?: string;
  topics?: string[];
  url: string;
};

const BLOG_TOPICS = [
  { id: 'all', label: 'All Hot Topics' },
  { id: 'ai', label: 'AI & Agents' },
  { id: 'web', label: 'Web & Full-Stack' },
  { id: 'data', label: 'Data & ML' },
  { id: 'careers', label: 'Tech Careers' },
];

const REPO_TOPICS = [
  { id: 'all', label: 'All Trending' },
  { id: 'ai', label: 'AI & LLMs' },
  { id: 'web', label: 'Web & UI' },
  { id: 'devtools', label: 'DevTools' },
  { id: 'data', label: 'Data & ML' },
];

function formatCount(value?: number) {
  if (value === undefined || !Number.isFinite(value)) return 'Popular';
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return String(value);
}

export function HotTopicsAndRepos() {
  const [blogTopic, setBlogTopic] = useState('all');
  const [repoTopic, setRepoTopic] = useState('all');
  const [blogs, setBlogs] = useState<HotBlog[]>([]);
  const [blogSource, setBlogSource] = useState('');
  const [blogMessage, setBlogMessage] = useState('');
  const [blogsLoading, setBlogsLoading] = useState(true);
  const [repos, setRepos] = useState<TrendingRepo[]>([]);
  const [repoSource, setRepoSource] = useState('');
  const [repoMessage, setRepoMessage] = useState('');
  const [reposLoading, setReposLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setBlogsLoading(true);
    fetch(`/api/discovery?type=blogs&topic=${encodeURIComponent(blogTopic)}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data: { blogs?: HotBlog[]; source?: string; message?: string }) => {
        setBlogs(data.blogs || []);
        setBlogSource(data.source || 'live');
        setBlogMessage(data.message || '');
      })
      .catch(() => setBlogs([]))
      .finally(() => setBlogsLoading(false));
    return () => controller.abort();
  }, [blogTopic]);

  useEffect(() => {
    const controller = new AbortController();
    setReposLoading(true);
    fetch(`/api/discovery?type=repos&topic=${encodeURIComponent(repoTopic)}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data: { repos?: TrendingRepo[]; source?: string; message?: string }) => {
        setRepos(data.repos || []);
        setRepoSource(data.source || 'github');
        setRepoMessage(data.message || '');
      })
      .catch(() => setRepos([]))
      .finally(() => setReposLoading(false));
    return () => controller.abort();
  }, [repoTopic]);

  return (
    <>
      <section className="hot-topics-section" id="hot-topics">
        <div className="discovery-head">
          <div>
            <span className="section-number">HOT TOPICS RIGHT NOW / {blogSource ? blogSource.toUpperCase() : 'LIVE'}</span>
            <h2>What engineers &amp; builders<br /><span>are reading this week.</span></h2>
          </div>
          <div className="topic-pills" role="tablist" aria-label="Filter hot topic blogs">
            {BLOG_TOPICS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={blogTopic === item.id}
                className={blogTopic === item.id ? 'is-active' : ''}
                onClick={() => setBlogTopic(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {blogsLoading ? (
          <p className="feed-status">Scanning live tech publications and AI discussions…</p>
        ) : blogs.length ? (
          <div className="hot-blogs-grid">
            {blogs.map((blog, index) => (
              <a href={blog.url} target="_blank" rel="noreferrer" className="hot-blog-card" key={blog.id}>
                <div className="hot-blog-meta">
                  <span>{String(index + 1).padStart(2, '0')} / {blog.tag || 'TRENDING'}</span>
                  <span>{blog.source || 'WEB'}</span>
                </div>
                <h3>{blog.title}</h3>
                {blog.snippet && <p>{blog.snippet}</p>}
                <span className="hot-blog-link">Read article <span>↗</span></span>
              </a>
            ))}
          </div>
        ) : (
          <p className="feed-status">{blogMessage || 'No live articles are available for this topic right now.'}</p>
        )}
      </section>

      <section className="trending-repos-section" id="trending-repos">
        <div className="discovery-head">
          <div>
            <span className="section-number">TRENDING ON GITHUB / {repoSource ? repoSource.toUpperCase() : 'LIVE'}</span>
            <h2>Open-source repositories<br /><span>shaping the stack.</span></h2>
          </div>
          <div className="topic-pills" role="tablist" aria-label="Filter trending GitHub repositories">
            {REPO_TOPICS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={repoTopic === item.id}
                className={repoTopic === item.id ? 'is-active' : ''}
                onClick={() => setRepoTopic(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {reposLoading ? (
          <p className="feed-status">Fetching trending repositories from GitHub…</p>
        ) : repos.length ? (
          <div className="repo-grid">
            {repos.map((repo) => (
              <article className="repo-card" key={repo.id}>
                <div className="repo-card-top">
                  <span className="repo-lang">{repo.language || 'Open Source'}</span>
                  <div className="repo-stats">
                    <span><Star size={12} /> {formatCount(repo.stars)}</span>
                    <span><GitFork size={12} /> {formatCount(repo.forks)}</span>
                  </div>
                </div>
                <h3>{repo.fullName}</h3>
                <p>{repo.description}</p>
                {Array.isArray(repo.topics) && repo.topics.length > 0 && (
                  <div className="repo-topics">
                    {repo.topics.map((topic) => <span key={topic}>{topic}</span>)}
                  </div>
                )}
                <a className="repo-view-link" href={repo.url} target="_blank" rel="noreferrer" aria-label={`View ${repo.fullName} repository on GitHub`}>View repository <span aria-hidden="true">↗</span></a>
              </article>
            ))}
          </div>
        ) : (
          <p className="feed-status">{repoMessage || 'No current repositories are available for this topic right now.'}</p>
        )}
      </section>
    </>
  );
}

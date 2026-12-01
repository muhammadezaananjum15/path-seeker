'use client';

import { FormEvent, useEffect, useState } from 'react';

type VideoArticle = {
  id: string | number;
  title: string;
  description?: string;
  url: string;
  thumbnail?: string | null;
  cover_image?: string | null;
  channelTitle?: string;
  duration?: string;
  category?: string;
  tags?: string[];
  tag_list?: string[];
  video?: { duration_in_minutes?: number };
  user?: { name?: string };
};

const CATEGORIES = ['All', 'Software Development', 'AI & Data', 'Cloud & DevOps', 'Design & Product', 'Career Growth'];

export function VideoFeed() {
  const [videos, setVideos] = useState<VideoArticle[]>([]);
  const [source, setSource] = useState('');
  const [category, setCategory] = useState('All');
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    fetch(`/api/media?q=${encodeURIComponent(query)}&category=${encodeURIComponent(category)}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((data: { videos?: VideoArticle[]; source?: string }) => {
        setVideos(data.videos || []);
        setSource(data.source || 'YouTube');
      })
      .catch(() => setVideos([]))
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [query, category]);

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    setQuery(searchInput.trim());
  }

  return (
    <section className="video-feed">
      <div className="video-controls">
        <div className="topic-pills" role="tablist" aria-label="Filter video categories">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={category === item}
              className={category === item ? 'is-active' : ''}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <form className="video-search" onSubmit={handleSearch}>
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search career videos, roadmaps, AI..."
            aria-label="Search career videos"
          />
          <button type="submit">Search ↗</button>
        </form>
      </div>

      <div className="video-feed-head">
        <span className="section-number">{source ? `${source.toUpperCase()} / VIDEO` : 'CAREER VIDEO FEED'}</span>
        <span>OPEN THE ORIGINAL VIDEO PAGE ↗</span>
      </div>

      {loading ? (
        <p className="video-feed-state">Looking for current videos…</p>
      ) : videos.length ? (
        <div className="video-feed-list">
          {videos.map((video, index) => {
            const thumb = video.thumbnail || video.cover_image;
            const tags = video.tags || video.tag_list || [];
            const author = video.channelTitle || video.user?.name || 'CREATOR';
            const duration = video.duration || (video.video?.duration_in_minutes ? `${video.video.duration_in_minutes} MIN` : '');
            return (
              <a href={video.url} target="_blank" rel="noreferrer" className="video-item" key={video.id}>
                <span className="video-index">{String(index + 1).padStart(2, '0')}</span>
                <div className="video-thumbnail">
                  {thumb ? <img src={thumb} alt="" loading="lazy" /> : <span className="thumbnail-type">FIELD<br />VIDEO</span>}
                  <span className="play-symbol">▶</span>
                </div>
                <div className="video-item-copy">
                  <span className="section-number">{tags.slice(0, 2).join(' · ').toUpperCase() || video.category?.toUpperCase() || 'CAREER VIDEO'}</span>
                  <h3>{video.title}</h3>
                  <p>{video.description || 'A video from the wider technology community.'}</p>
                  <span className="video-author">{author}{duration ? ` · ${duration}` : ''}</span>
                </div>
                <span className="video-open">↗</span>
              </a>
            );
          })}
        </div>
      ) : (
        <div className="video-empty">
          <p>No videos matched that filter. Try another category or clear your search.</p>
          <button type="button" onClick={() => { setCategory('All'); setSearchInput(''); setQuery(''); }}>
            Reset video filters ↗
          </button>
        </div>
      )}
    </section>
  );
}

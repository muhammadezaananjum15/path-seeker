'use client';

import { useEffect, useState } from 'react';

type VideoArticle = { id: number; title: string; description?: string; url: string; video?: { duration_in_minutes?: number }; cover_image?: string | null; published_at?: string; tag_list?: string[]; user?: { name?: string } };

export function VideoFeed() {
  const [videos, setVideos] = useState<VideoArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/media', { signal: controller.signal })
      .then((response) => response.json())
      .then((data: { videos?: VideoArticle[] }) => setVideos(data.videos || []))
      .catch(() => setVideos([]))
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  return <section className="video-feed"><div className="video-feed-head"><span className="section-number">DEV COMMUNITY / VIDEO</span><span>OPEN THE ORIGINAL VIDEO PAGE ↗</span></div>{loading ? <p className="video-feed-state">Looking for current videos…</p> : videos.length ? <div className="video-feed-list">{videos.map((video, index) => <a href={video.url} target="_blank" rel="noreferrer" className="video-item" key={video.id}><span className="video-index">{String(index + 1).padStart(2, '0')}</span><div className="video-thumbnail">{video.cover_image ? <img src={video.cover_image} alt="" loading="lazy"/> : <span className="thumbnail-type">FIELD<br/>VIDEO</span>}<span className="play-symbol">▶</span></div><div className="video-item-copy"><span className="section-number">{(video.tag_list || []).slice(0, 2).join(' · ').toUpperCase() || 'COMMUNITY VIDEO'}</span><h3>{video.title}</h3><p>{video.description || 'A video from the wider technology community.'}</p><span className="video-author">{video.user?.name || 'DEV COMMUNITY'}{video.video?.duration_in_minutes ? ` · ${video.video.duration_in_minutes} MIN` : ''}</span></div><span className="video-open">↗</span></a>)}</div> : <div className="video-empty"><p>The public video feed is taking a pause.</p><a href="https://dev.to/t/videos" target="_blank" rel="noreferrer">Browse videos on DEV Community ↗</a></div>}</section>;
}

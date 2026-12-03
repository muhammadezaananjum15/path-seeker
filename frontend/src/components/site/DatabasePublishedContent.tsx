'use client';

import { useEffect, useState } from 'react';

type PublishedArticle = { _id: string; title: string; body: string; category?: string; tags?: string[]; readTimeMinutes?: number; author?: { name?: string } };

export function DatabasePublishedContent() {
  const [articles, setArticles] = useState<PublishedArticle[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/blogs?limit=9', { signal: controller.signal, cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Published articles are unavailable.');
        return response.json() as Promise<{ articles?: PublishedArticle[] }>;
      })
      .then((data) => setArticles(data.articles || []))
      .catch((error: unknown) => { if (error instanceof Error && error.name !== 'AbortError') setFailed(true); });
    return () => controller.abort();
  }, []);

  return <section className="database-published" aria-labelledby="published-notes-title"><div className="database-published-intro"><span className="section-number">PUBLISHED BY PATHSEEKER</span><h2 id="published-notes-title">Field notes from the team.</h2><p>Posts published by the editorial team appear here after review in the admin panel.</p></div>{failed ? <p className="feed-status">Published field notes are temporarily unavailable.</p> : articles.length ? <div className="database-published-list">{articles.map((article) => <details key={article._id}><summary><span>{article.category || 'Field note'} · {article.readTimeMinutes || 5} MIN READ</span><strong>{article.title}</strong><i>READ ↘</i></summary><div><p>{article.body}</p><span>By {article.author?.name || 'PathSeeker Editorial'}</span></div></details>)}</div> : <p className="feed-status">No additional published posts yet. Browse the PathSeeker essays above.</p>}</section>;
}

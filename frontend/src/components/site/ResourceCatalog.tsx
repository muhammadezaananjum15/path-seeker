'use client';

import { useEffect, useState } from 'react';

type CatalogItem = {
  _id: string;
  title: string;
  category: string;
  description: string;
  resourceKind: string;
  fileUrl?: string;
  officialUrl?: string;
  provider?: string;
  primaryLanguage?: string;
  technologies?: string[];
  useCases?: string[];
  credentialType?: string;
  costNotes?: string;
  prerequisites?: string;
  skills?: string[];
  careers?: string[];
  difficulty?: string;
  verifiedAt?: string;
};

const careerFilters = ['All', 'Software Engineer', 'Data Scientist', 'Cybersecurity'];

export function ResourceCatalog({ kind }: { kind: 'repository' | 'certification' | 'course' | 'learning' }) {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [career, setCareer] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const kindQuery = kind === 'learning' ? 'certification,course' : kind;
    const params = new URLSearchParams({ kind: kindQuery, limit: '50' });
    if (career !== 'All') params.set('career', career);
    if (search.trim()) params.set('search', search.trim());
    setLoading(true);
    fetch(`/api/resources?${params}`, { signal: controller.signal, cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Catalog is currently unavailable.');
        return response.json() as Promise<{ resources?: CatalogItem[] }>;
      })
      .then((data) => setItems(data.resources || []))
      .catch((reason: unknown) => { if (!(reason instanceof Error) || reason.name !== 'AbortError') setError('The catalog could not be loaded. Please try again shortly.'); })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [career, kind, search]);

  const isRepo = kind === 'repository';
  return <main className="resource-library curated-catalog">
    <header className="resource-library-head">
      <span className="eyebrow">PATHSEEKER / {isRepo ? 'OPEN SOURCE MAP' : 'AI LEARNING PATHS'}</span>
      <h1>{isRepo ? <>Build with<br/><em>open source.</em></> : <>Learn AI for<br/><em>your next role.</em></>}</h1>
      <p>{isRepo ? 'Explore useful public repositories, what they help you build, and the skills you can practice by reading or contributing to their code.' : 'Find current, official AI learning options for software engineering, data science, and cybersecurity. Exam credentials, course certificates, and free digital credentials are labeled separately.'}</p>
    </header>
    {!isRepo && <p className="catalog-note">Credential costs and availability can vary by region. Check the provider’s page before enrolling. Last reviewed dates appear on each listing.</p>}
    <div className="catalog-controls">
      <label>SEARCH<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={isRepo ? 'Try Python, agents, security…' : 'Try machine learning, cloud, security…'} /></label>
      <div className="catalog-careers" role="group" aria-label="Filter by career path">{careerFilters.map((item) => <button key={item} type="button" aria-pressed={career === item} className={career === item ? 'is-active' : ''} onClick={() => setCareer(item)}>{item === 'All' ? 'All career paths' : item}</button>)}</div>
    </div>
    {loading ? <p className="resource-state">Loading the catalog…</p> : error ? <p className="resource-state" role="alert">{error}</p> : (kind === 'learning' ? items.filter((item) => ['AI Certification', 'AI Learning', 'Cybersecurity', 'Data Science'].includes(item.category)) : items).length ? <div className="catalog-grid">
      {(kind === 'learning' ? items.filter((item) => ['AI Certification', 'AI Learning', 'Cybersecurity', 'Data Science'].includes(item.category)) : items).map((item) => <article className="catalog-card" key={item._id}>
        <div className="resource-meta"><span>{isRepo ? item.primaryLanguage || 'Open source' : item.provider || 'Learning provider'}</span><span>{isRepo ? item.difficulty || 'Project' : item.credentialType || item.resourceKind}</span></div>
        <h2>{item.title}</h2><p>{item.description}</p>
        {!isRepo && <div className="catalog-fact"><strong>{item.costNotes || 'See provider for current price and access'}</strong>{item.prerequisites && <span>Before you start: {item.prerequisites}</span>}</div>}
        {isRepo && !!item.technologies?.length && <div className="resource-tags">{item.technologies.slice(0, 6).map((tag) => <span key={tag}>{tag}</span>)}</div>}
        {!!item.skills?.length && <div className="resource-tags">{item.skills.slice(0, 5).map((tag) => <span key={tag}>{tag}</span>)}</div>}
        {!!item.careers?.length && <div className="catalog-career-tags">Recommended for: {item.careers.join(' · ')}</div>}
        {item.verifiedAt && <small className="catalog-verified">Provider details checked {new Date(item.verifiedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}</small>}
        <a className="catalog-open" href={item.officialUrl || item.fileUrl || '#'} target="_blank" rel="noreferrer">{isRepo ? 'View repository' : item.resourceKind === 'certification' ? 'Official certification page' : 'Open learning page'} <span aria-hidden="true">↗</span></a>
      </article>)}
    </div> : <p className="resource-state">No entries match this filter yet. Try another career path or search term.</p>}
  </main>;
}

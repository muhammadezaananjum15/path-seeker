'use client';

import { FormEvent, useEffect, useState } from 'react';
import { BookOpen, ExternalLink, FileText, GitBranch, Award, GraduationCap, X } from 'lucide-react';

type ResourceItem = {
  _id: string;
  title: string;
  resourceKind: 'document' | 'repository' | 'certification' | 'course' | 'documentation';
  category: string;
  description: string;
  fileUrl?: string;
  officialUrl?: string;
  fileType?: string;
  fileSize?: string;
  provider?: string;
  difficulty?: string;
  primaryLanguage?: string;
  credentialType?: string;
  costNotes?: string;
  skills?: string[];
  technologies?: string[];
  pageCount?: number;
};

type ResourceDetail = {
  resource: ResourceItem & { extractedContent?: string };
  sections: Array<{ ordinal: number; heading: string; text: string }>;
};

const KINDS = [
  { id: 'all', label: 'All Library' },
  { id: 'document', label: 'Guides & PDFs' },
  { id: 'certification', label: 'AI Certifications' },
  { id: 'repository', label: 'GitHub Repos' },
  { id: 'course', label: 'Courses' },
  { id: 'documentation', label: 'Talks & Docs' },
];

function KindIcon({ kind }: { kind: ResourceItem['resourceKind'] }) {
  if (kind === 'certification') return <Award size={14} />;
  if (kind === 'repository') return <GitBranch size={14} />;
  if (kind === 'course') return <GraduationCap size={14} />;
  if (kind === 'document') return <FileText size={14} />;
  return <BookOpen size={14} />;
}

export function ResourcesLibrary() {
  const [kind, setKind] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeDoc, setActiveDoc] = useState<ResourceDetail | null>(null);
  const [docLoading, setDocLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const params = new URLSearchParams({ limit: '60' });
    if (kind !== 'all') params.set('kind', kind);
    if (query) params.set('q', query);

    fetch(`/api/resources?${params.toString()}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data: { resources?: ResourceItem[]; pagination?: { total?: number } }) => {
        setResources(data.resources || []);
        setTotal(data.pagination?.total || (data.resources || []).length);
      })
      .catch(() => setResources([]))
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [kind, query]);

  async function openDocument(id: string) {
    setDocLoading(true);
    try {
      const res = await fetch(`/api/resources/${id}`);
      const data = (await res.json()) as ResourceDetail & { success?: boolean };
      if (data.success && data.resource) setActiveDoc({ resource: data.resource, sections: data.sections || [] });
    } finally {
      setDocLoading(false);
    }
  }

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    setQuery(searchInput.trim());
  }

  return (
    <main className="resources-screen">
      <section className="page-lead" data-section="direction">
        <div className="page-lead-meta">
          <span>PATHSEEKER / RESOURCE VAULT</span>
          <span>MONGODB LIBRARY · {total} ITEMS</span>
        </div>
        <h1>Guides, repos &amp;<br /><span>certifications.</span></h1>
        <p>Every PDF guide, AI certification, trending GitHub repository, and roadmap stored in PathSeeker’s MongoDB library—searchable and ready to read.</p>
      </section>

      <section className="resources-toolbar">
        <div className="topic-pills" role="tablist" aria-label="Filter library by resource type">
          {KINDS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={kind === item.id}
              className={kind === item.id ? 'is-active' : ''}
              onClick={() => setKind(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <form className="video-search" onSubmit={handleSearch}>
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search certifications, repos, roadmaps..."
            aria-label="Search resources"
          />
          <button type="submit">Search ↗</button>
        </form>
      </section>

      <section className="resources-body">
        {loading ? (
          <p className="feed-status">Loading resources from MongoDB…</p>
        ) : resources.length === 0 ? (
          <p className="feed-status">No resources matched that filter. Try switching categories or clearing your search.</p>
        ) : (
          <div className="resources-grid">
            {resources.map((item) => {
              const link = item.officialUrl || item.fileUrl;
              const isStoredDoc = item.resourceKind === 'document' && !link;
              return (
                <article className="resource-card" key={item._id}>
                  <div className="resource-card-top">
                    <span className="resource-kind">
                      <KindIcon kind={item.resourceKind} /> {item.resourceKind.toUpperCase()}
                    </span>
                    <span className="resource-cat">{item.category}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <div className="resource-meta-line">
                    <span>{item.resourceKind === 'document' ? 'Provided by PathSeeker' : item.provider || 'Provided by PathSeeker'}</span>
                    {item.primaryLanguage && <span>{item.primaryLanguage}</span>}
                    {item.difficulty && item.difficulty !== 'Unspecified' && <span>{item.difficulty}</span>}
                    {item.pageCount ? <span>{item.pageCount} pages · {item.fileSize}</span> : null}
                  </div>
                  {item.costNotes && <div className="resource-cost">{item.costNotes}</div>}
                  {Array.isArray(item.skills) && item.skills.length > 0 && (
                    <div className="repo-topics">
                      {item.skills.slice(0, 4).map((skill) => <span key={skill}>{skill}</span>)}
                    </div>
                  )}
                  <div className="resource-card-foot">
                    {isStoredDoc ? (
                      <button type="button" className="resource-read-btn" onClick={() => void openDocument(item._id)}>
                        {docLoading ? 'Opening…' : 'Read full guide ↗'}
                      </button>
                    ) : link ? (
                      <a href={link} target="_blank" rel="noreferrer" className="resource-read-btn">
                        Open resource <ExternalLink size={12} />
                      </a>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {activeDoc && (
        <div className="resource-modal-backdrop" role="dialog" aria-modal="true" aria-label={activeDoc.resource.title}>
          <div className="resource-modal">
            <header className="resource-modal-head">
              <div>
                <span className="eyebrow">{activeDoc.resource.category.toUpperCase()} · PROVIDED BY PATHSEEKER</span>
                <h2>{activeDoc.resource.title}</h2>
              </div>
              <button type="button" onClick={() => setActiveDoc(null)} aria-label="Close reader">
                <X size={18} />
              </button>
            </header>
            <div className="resource-modal-body">
              {activeDoc.sections.length > 0 ? (
                activeDoc.sections.map((sec) => (
                  <section key={sec.ordinal} className="resource-modal-section">
                    <h3>{sec.heading}</h3>
                    <p>{sec.text}</p>
                  </section>
                ))
              ) : (
                <p>{activeDoc.resource.extractedContent || activeDoc.resource.description}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

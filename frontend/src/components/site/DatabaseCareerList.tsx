'use client';

import { useEffect, useState } from 'react';

type Career = { _id: string; title: string; domain?: string; description?: string; demandLevel?: string };

const FALLBACK_CAREERS: Career[] = [
  { _id: 'fallback-software', title: 'Software Engineer', domain: 'Technology', description: 'Build, test, and improve digital products with code, collaboration, and careful problem solving.', demandLevel: 'high' },
  { _id: 'fallback-data', title: 'Data and AI Analyst', domain: 'Data & AI', description: 'Turn data into useful evidence, reports, and decisions for teams and customers.', demandLevel: 'high' },
  { _id: 'fallback-product', title: 'Product Designer', domain: 'Design & Product', description: 'Understand people’s needs and shape clear, useful experiences across digital products.', demandLevel: 'high' },
  { _id: 'fallback-cloud', title: 'Cloud and DevOps Engineer', domain: 'Cloud & Infrastructure', description: 'Automate delivery and keep software systems reliable, observable, and secure.', demandLevel: 'high' },
  { _id: 'fallback-security', title: 'Cybersecurity Analyst', domain: 'Security', description: 'Find risks, protect systems, and help teams respond to security problems.', demandLevel: 'high' },
  { _id: 'fallback-content', title: 'Technical Writer and Content Strategist', domain: 'Writing & Education', description: 'Make complex products and ideas easier to understand through documentation and content.', demandLevel: 'medium' },
];

export function DatabaseCareerList() {
  const [careers, setCareers] = useState<Career[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/jobs?limit=6', { signal: controller.signal, cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Career positions are unavailable.');
        return response.json() as Promise<{ careers?: Career[] }>;
      })
      .then((data) => setCareers(data.careers?.length ? data.careers : FALLBACK_CAREERS))
      .catch((error: unknown) => { if (error instanceof Error && error.name !== 'AbortError') setCareers(FALLBACK_CAREERS); });
    return () => controller.abort();
  }, []);

  return <section className="database-careers" aria-labelledby="career-bank-title">
    <div><span className="section-number">PATHSEEKER CAREER BANK / DATABASE</span><h2 id="career-bank-title">Explore role families.</h2><p>Compare the work, skills, and learning routes behind each title.</p></div>
    {careers.length ? <div className="database-career-list">{careers.map((career) => <article key={career._id}><div><span>{career.domain || 'Career path'}{career.demandLevel ? ` · ${career.demandLevel} demand` : ''}</span><h3>{career.title}</h3></div><p>{career.description}</p></article>)}</div> : <p className="feed-status">Loading career paths…</p>}
  </section>;
}

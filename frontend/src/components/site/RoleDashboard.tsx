'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type User = { name: string; email: string; role: 'student' | 'graduate' | 'professional' };
type SavedResource = { resourceId: string; title: string; category?: string; excerpt?: string };
type SavedMap = { _id: string; title?: string; priorities?: string[]; reflection?: string; guidance?: string; resourceRecommendations?: SavedResource[] };

const guides = {
  student: {
    title: 'Build your first direction.',
    intro: 'Explore subjects, try a small project, and keep track of the work you want to learn.',
    actions: [['Take the career check-in', '/quiz'], ['Explore learning notes', '/blogs'], ['Browse role descriptions', '/careers']],
  },
  graduate: {
    title: 'Turn learning into evidence.',
    intro: 'Compare role requirements, choose a project that shows your skills, and save paths to revisit.',
    actions: [['Explore current roles', '/careers'], ['Plan your next direction', '/quiz'], ['Read career field notes', '/blogs']],
  },
  professional: {
    title: 'Make your next move deliberate.',
    intro: 'Map transferable strengths, notice skills you want to build, and explore adjacent roles at your own pace.',
    actions: [['Review your career map', '/quiz'], ['Explore adjacent roles', '/careers'], ['Read about changing work', '/blogs']],
  },
} as const;

export function RoleDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [savedMaps, setSavedMaps] = useState<SavedMap[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Sign in to open your dashboard.');
        return response.json() as Promise<{ user?: User }>;
      })
      .then((data) => { if (active && data.user) setUser(data.user); })
      .catch(() => { if (active) setUser(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!user) return;
    fetch('/api/career-path', { cache: 'no-store' })
      .then(async (response) => response.ok ? response.json() as Promise<{ assessments?: SavedMap[] }> : { assessments: [] })
      .then((data) => setSavedMaps(data.assessments || []))
      .catch(() => setSavedMaps([]));
  }, [user]);

  if (loading) return <main className="account-screen" aria-busy="true"><p>Opening your PathSeeker dashboard…</p></main>;
  if (!user) return <main className="account-screen"><span className="eyebrow">PATHSEEKER / YOUR DASHBOARD</span><h1>Sign in to<br />find your <span>place.</span></h1><p>Your dashboard keeps career exploration connected to your account.</p><Link className="auth-submit account-signin" href="/login">Sign in <span>↗</span></Link></main>;

  const guide = guides[user.role] || guides.student;
  const completion = Math.min(100, 40 + (savedMaps.length ? 35 : 0) + (guide.actions.length > 0 ? 25 : 0));
  const latestMap = savedMaps[0];
  return <main className="account-screen role-dashboard">
    <span className="eyebrow">PATHSEEKER / {user.role.toUpperCase()} DASHBOARD</span>
    <h1>Welcome back,<br /><span>{user.name.split(' ')[0]}.</span></h1>
    <p>{user.email}</p>
    <section className="dashboard-guide"><span className="eyebrow">A PLACE TO BEGIN</span><h2>{guide.title}</h2><p>{guide.intro}</p><nav aria-label="Dashboard next steps">{guide.actions.map(([label, href]) => <Link key={href} href={href}>{label} ↗</Link>)}</nav></section>
    <section className="dashboard-overview" aria-label="Dashboard overview">
      <article className="dashboard-card dashboard-card-wide"><span className="eyebrow">YOUR PROGRESS</span><div className="dashboard-card-heading"><h2>{completion}%</h2><span>PROFILE &amp; EXPLORATION</span></div><div className="dashboard-progress"><i style={{ width: `${completion}%` }} /></div><p>{savedMaps.length ? 'Your saved map is connected. Choose one next action and keep moving.' : 'Take the check-in to create your first saved career map.'}</p><Link href={savedMaps.length ? '/account' : '/quiz'}>{savedMaps.length ? 'Review saved maps ↗' : 'Start the check-in ↗'}</Link></article>
      <article className="dashboard-card"><span className="eyebrow">SAVED MAPS</span><strong className="dashboard-number">{String(savedMaps.length).padStart(2, '0')}</strong><p>{savedMaps.length ? 'Career maps ready to revisit.' : 'No saved map yet.'}</p><Link href="/account">Open account ↗</Link></article>
      <article className="dashboard-card"><span className="eyebrow">YOUR LENS</span><strong className="dashboard-number dashboard-role-word">{user.role === 'professional' ? 'GROW' : user.role === 'graduate' ? 'LAUNCH' : 'LEARN'}</strong><p>{latestMap?.title || 'Choose a direction through the quiz.'}</p><Link href="/careers">Browse roles ↗</Link></article>
      <article className="dashboard-card dashboard-card-wide dashboard-next"><span className="eyebrow">NEXT ACTION</span><h3>{guide.actions[0][0]}</h3><p>{latestMap?.reflection || 'Pick one small action you can complete this week and use it as evidence for your next decision.'}</p><Link href={guide.actions[0][1]}>Open next step ↗</Link></article>
    </section>
    <section className="dashboard-saved"><div><span className="eyebrow">YOUR ACCOUNT</span><h2>Keep your saved career maps together.</h2><p>Review, rename, and update the maps connected to your profile.</p></div><Link href="/account">OPEN SAVED MAPS ↗</Link></section>
    {latestMap?.resourceRecommendations?.length ? <section className="dashboard-saved"><div><span className="eyebrow">YOUR LATEST MAP / MATCHED READING</span><h2>Learning material picked from your interests.</h2><p>These sources were retrieved from PathSeeker’s indexed document library for your latest assessment.</p>{latestMap.resourceRecommendations.slice(0, 4).map((resource) => <article key={resource.resourceId}><strong>{resource.title}</strong><p>{resource.category} · {resource.excerpt}</p><Link href={`/resources?search=${encodeURIComponent(resource.title)}`}>READ COMPLETE RESOURCE ↗</Link></article>)}</div><Link href="/resources">OPEN RESOURCE LIBRARY ↗</Link></section> : null}
  </main>;
}

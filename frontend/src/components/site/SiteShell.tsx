'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChatAssistant } from './ChatAssistant';

const navigation = [
  { href: '/about', label: 'Why PathSeeker' },
  { href: '/quiz', label: 'Take the quiz' },
  { href: '/careers', label: 'Explore work' },
  { href: '/multimedia', label: 'Watch' },
  { href: '/blogs', label: 'Field notes' },
];

const progressSections = [
  { id: 'direction', label: 'A changing workplace' },
  { id: 'pressure', label: 'What stays human' },
  { id: 'paths', label: 'More routes into tech' },
  { id: 'live-work', label: 'Open roles' },
  { id: 'field-notes', label: 'Field notes' },
];

type AccountSnapshot = { name: string; email?: string };

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('direction');
  const [account, setAccount] = useState<AccountSnapshot | null>(null);
  const isHome = pathname === '/';

  useEffect(() => {
    setMenuOpen(false);
    try {
      const saved = sessionStorage.getItem('pathseeker_account');
      if (saved) setAccount(JSON.parse(saved) as AccountSnapshot);
    } catch { /* Session state is optional. */ }

    const handleAccount = (event: Event) => {
      const detail = (event as CustomEvent<AccountSnapshot | null>).detail;
      setAccount(detail);
    };
    window.addEventListener('pathseeker:account', handleAccount);

    const revealItems = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal], main > section:not(.home-hero), main > section figure, main > section img, .footer-gallery, .footer-gallery figure, .footer-gallery img'));
    revealItems.forEach((item) => item.setAttribute('data-reveal', ''));
    const revealObserver = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).classList.add('is-in');
          revealObserver?.unobserve(entry.target);
        }
      }
    }, { threshold: 0.1, rootMargin: '0px 0px -35px 0px' }) : null;
    if (revealObserver) revealItems.forEach((item) => revealObserver.observe(item));
    else revealItems.forEach((item) => item.classList.add('is-in'));

    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-section]'));
    if (!sections.length || !('IntersectionObserver' in window)) {
      return () => {
        revealObserver?.disconnect();
        window.removeEventListener('pathseeker:account', handleAccount);
      };
    }
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveSection((visible.target as HTMLElement).dataset.section || 'direction');
    }, { rootMargin: '-25% 0px -60% 0px', threshold: [0, 0.15, 0.35] });
    sections.forEach((section) => observer.observe(section));
    return () => {
      observer.disconnect();
      revealObserver?.disconnect();
      window.removeEventListener('pathseeker:account', handleAccount);
    };
  }, [pathname]);

  async function signOut() {
    const token = sessionStorage.getItem('pathseeker_access_token');
    if (token) await fetch('/api/auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
    sessionStorage.removeItem('pathseeker_access_token');
    sessionStorage.removeItem('pathseeker_refresh_token');
    sessionStorage.removeItem('pathseeker_account');
    setAccount(null);
    window.dispatchEvent(new CustomEvent('pathseeker:account', { detail: null }));
  }

  return <>
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label="PathSeeker home">pathseeker<span className="wordmark-period">.</span></Link>
      <nav className={menuOpen ? 'nav is-open' : 'nav'} aria-label="Main navigation">
        {navigation.map((item) => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? 'page' : undefined}>{item.label}</Link>)}
        <span className="nav-divider" />
        {account ? <><Link href="/account" className="nav-account">{account.name}</Link><button type="button" className="nav-text-button" onClick={signOut}>Sign out</button></> : <><Link href="/login" className="nav-auth">Sign in</Link><Link href="/register" className="nav-auth">Create account</Link></>}
      </nav>
      <button className="menu-button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-label={menuOpen ? 'Close menu' : 'Open menu'}><i /><i /></button>
    </header>
    {isHome && <aside className="page-index" aria-label="Home page sections">{progressSections.map((section, index) => <a key={section.id} className={activeSection === section.id ? 'is-active' : ''} href={`#${section.id}`} aria-label={`${index + 1}. ${section.label}`} title={section.label}><span>{String(index + 1).padStart(2, '0')}</span><i /></a>)}</aside>}
    <div className="site-body" key={pathname}>{children}</div>
    <ChatAssistant />
    <section className="footer-gallery" aria-labelledby="footer-gallery-title">
      <div className="footer-gallery-heading"><span>WORK IS MADE BETWEEN PEOPLE</span><h2 id="footer-gallery-title">A future with<br/><em>more than one way in.</em></h2><p>Notice the work around the tools: the questions, care, ideas, and decisions that keep technology connected to real life.</p></div>
      <div className="footer-gallery-track">
        <figure><img src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=85" alt="A small team thinking together at a table" loading="lazy"/><figcaption><span>PEOPLE / 01</span><strong>Start with a real question.</strong></figcaption></figure>
        <figure><img src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=85" alt="A technologist building and testing a project" loading="lazy"/><figcaption><span>PRACTICE / 02</span><strong>Make something you can learn from.</strong></figcaption></figure>
        <figure><img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=85" alt="Colleagues sharing ideas around a work table" loading="lazy"/><figcaption><span>CONTEXT / 03</span><strong>Keep the human part in view.</strong></figcaption></figure>
      </div>
    </section>
    <footer className="site-footer">
      <div className="footer-headline"><div><span>PATHSEEKER / A PLACE TO BEGIN</span><p>Find a way into<br/><em>work that matters.</em></p></div><div><p>Work will keep changing. You can keep learning, changing direction, and finding new ways to contribute.</p><Link href="/quiz" className="footer-start-link">Start with the career check-in <span>↗</span></Link></div></div>
      <div className="footer-main"><div className="footer-brand"><Link className="wordmark" href="/" aria-label="PathSeeker home">pathseeker<span className="wordmark-period">.</span></Link><p>Thoughtful guidance for people finding their direction in an AI-shaped industry.</p><span>CAREERS ARE MORE THAN JOB TITLES.</span></div><div className="footer-link-groups"><div><span>EXPLORE</span><nav aria-label="Footer navigation">{navigation.map((item) => <Link href={item.href} key={item.href}>{item.label}</Link>)}<Link href="/">Home</Link></nav></div><div><span>KEEP IN TOUCH</span><nav aria-label="Account and contact links"><Link href="/contact">Contact</Link><Link href="/login">Sign in</Link><Link href="/register">Create account</Link></nav></div></div></div>
      <div className="footer-bottom"><span>© 2026 PATHSEEKER</span><span>AN OPEN MAP FOR CHANGING WORK.</span><Link href="/contact">Send us a note ↗</Link></div>
    </footer>
  </>;
}

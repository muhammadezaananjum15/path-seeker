import type { Metadata } from 'next';
import { SiteShell } from '../components/site/SiteShell';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://pathseeker.co'),
  title: { default: 'PathSeeker — Work is changing. Your next move is still yours.', template: '%s | PathSeeker' },
  description: 'A thoughtful guide to AI-shaped work, career interests, live roles, and the skills that travel through change.',
  applicationName: 'PathSeeker',
  openGraph: {
    type: 'website',
    siteName: 'PathSeeker',
    title: 'PathSeeker — Work is changing. Your next move is still yours.',
    description: 'Explore career interests, current roles, and practical skills for changing work.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PathSeeker — Work is changing. Your next move is still yours.',
    description: 'Explore career interests, current roles, and practical skills for changing work.',
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'PathSeeker',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://pathseeker.co',
  description: 'Career exploration and practical guidance for changing work.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} /><SiteShell>{children}</SiteShell></body>
    </html>
  );
}

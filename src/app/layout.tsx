import type { Metadata } from 'next';
import { SiteShell } from '../components/site/SiteShell';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'PathSeeker — Work is changing. Your next move is still yours.', template: '%s | PathSeeker' },
  description: 'A thoughtful guide to AI-shaped work, career interests, live roles, and the skills that travel through change.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><SiteShell>{children}</SiteShell></body>
    </html>
  );
}

import type { MetadataRoute } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://pathseeker.co';
const publicPages = ['', '/about', '/careers', '/quiz', '/blogs', '/multimedia', '/resources', '/github', '/certifications', '/courses', '/contact'];

export default function sitemap(): MetadataRoute.Sitemap {
  const root = siteUrl.replace(/\/$/, '');
  return publicPages.map((page) => ({
    url: `${root}${page}`,
    changeFrequency: page === '/careers' || page === '/blogs' ? 'daily' : 'weekly',
    priority: page === '' ? 1 : 0.7,
  }));
}

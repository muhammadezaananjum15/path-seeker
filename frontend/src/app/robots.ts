import type { MetadataRoute } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://pathseeker.co';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/admin/', '/account/', '/dashboard/'] },
    sitemap: `${siteUrl.replace(/\/$/, '')}/sitemap.xml`,
  };
}

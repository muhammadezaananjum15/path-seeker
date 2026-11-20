import { notFound } from 'next/navigation';
import { ArticlePage } from '../../../components/site/MarketingPages';

const slugs = [
  'ai-is-a-tool-not-a-career-plan',
  'your-first-tech-role-is-not-your-last',
  'skills-that-travel-through-change',
  'choose-a-first-role-without-a-perfect-plan',
  'a-small-project-that-shows-how-you-think',
  'read-a-job-post-for-the-work-inside-it',
];

export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!slugs.includes(slug)) notFound();
  return <ArticlePage slug={slug} />;
}

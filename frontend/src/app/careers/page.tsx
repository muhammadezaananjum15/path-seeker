import { Metadata } from 'next';
import { CareersPage, PathKeyFromQuery } from '../../components/site/MarketingPages';

export const metadata: Metadata = { title: 'Explore technology work — PathSeeker', description: 'Open remote roles connected to your interests, with room to explore the work behind each title.' };

export default async function Page({ searchParams }: { searchParams: Promise<{ path?: string }> }) {
  const { path } = await searchParams;
  return <CareersPage initialPath={PathKeyFromQuery(path)} />;
}

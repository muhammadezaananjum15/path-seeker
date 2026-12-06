import { Metadata } from 'next';
import { ResourcesLibrary } from '../../components/site/ResourcesLibrary';

export const metadata: Metadata = {
  title: 'Resources, Certifications & Repos — PathSeeker',
  description: 'Explore AI certifications, trending GitHub repositories, roadmaps, and extracted guides stored in PathSeeker.',
};

export default function Page() {
  return <ResourcesLibrary />;
}

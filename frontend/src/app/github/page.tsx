import type { Metadata } from 'next';
import { ResourceCatalog } from '../../components/site/ResourceCatalog';

export const metadata: Metadata = { title: 'GitHub projects', description: 'Open source GitHub repositories for learning AI, software engineering, data science, and cybersecurity.' };

export default function GitHubPage() {
  return <ResourceCatalog kind="repository" />;
}

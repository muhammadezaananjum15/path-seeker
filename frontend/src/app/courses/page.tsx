import type { Metadata } from 'next';
import { ResourceCatalog } from '../../components/site/ResourceCatalog';

export const metadata: Metadata = { title: 'AI courses and free credentials', description: 'Find AI courses, certificates, and free digital credentials relevant to software, data, and cybersecurity careers.' };

export default function CoursesPage() {
  return <ResourceCatalog kind="course" />;
}

import type { Metadata } from 'next';
import { ResourceCatalog } from '../../components/site/ResourceCatalog';

export const metadata: Metadata = { title: 'AI certifications and courses', description: 'Compare official AI certifications, course certificates, and free digital credentials by career path.' };

export default function CertificationsPage() {
  return <ResourceCatalog kind="learning" />;
}

import type { Metadata } from 'next';
import { RoleDashboard } from '../../components/site/RoleDashboard';

export const metadata: Metadata = { title: 'Your career dashboard' };

export default function Page() { return <RoleDashboard />; }

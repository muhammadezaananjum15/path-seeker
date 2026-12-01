import { Metadata } from 'next';
import { AdminConsole } from '../../components/site/AdminConsole';

export const metadata: Metadata = { title: 'Admin Console — PathSeeker' };

export default function Page() {
  return <AdminConsole />;
}

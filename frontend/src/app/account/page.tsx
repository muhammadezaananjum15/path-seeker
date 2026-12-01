import { Metadata } from 'next';
import { AccountPage } from '../../components/site/AuthExperience';

export const metadata: Metadata = { title: 'Your PathSeeker account' };
export default function Page() { return <AccountPage />; }

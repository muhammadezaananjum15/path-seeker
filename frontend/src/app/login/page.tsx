import { Metadata } from 'next';
import { AuthExperience } from '../../components/site/AuthExperience';

export const metadata: Metadata = { title: 'Sign in — PathSeeker' };
export default function Page() { return <AuthExperience mode="login" />; }

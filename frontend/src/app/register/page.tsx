import { Metadata } from 'next';
import { AuthExperience } from '../../components/site/AuthExperience';

export const metadata: Metadata = { title: 'Create an account — PathSeeker' };
export default function Page() { return <AuthExperience mode="register" />; }

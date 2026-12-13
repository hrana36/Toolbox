import type { Metadata } from 'next';
import RegisterClient from './RegisterClient';

const BASE_URL = 'https://ranatoolbox.com';

export const metadata: Metadata = {
  title: 'Student Registration — Fresh Graduate Classes & Crash Courses | ফ্রেশ গ্র্যাজুয়েট রেজিস্ট্রেশন',
  description:
    'Register for Fresh Graduate Career Launchpad live classes and crash courses. Learn practical IT & cloud skills, ATS resume writing, interview prep, and mentorship from industry experts.',
  alternates: {
    canonical: '/register'
  },
  openGraph: {
    title: 'Register for Fresh Graduate Classes & Crash Courses | Rana Toolbox',
    description:
      'Reserve your seat to land your first industry job with live crash courses and industry expert mentorship.',
    url: `${BASE_URL}/register`,
    type: 'website'
  }
};

export default function RegisterPage() {
  return <RegisterClient />;
}

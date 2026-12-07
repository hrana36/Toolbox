import type { Metadata } from 'next';
import TermsClient from '../terms/TermsClient';

const BASE_URL = 'https://toolbox-ten-omega.vercel.app';

export const metadata: Metadata = {
  title: 'Terms of Service | ব্যবহারের শর্তাবলি',
  description:
    'Terms of Service for Rana Systems & Security Center & Toolbox: acceptable use, client-side utility disclaimer, paid consulting & refund policy, and governing law.',
  alternates: {
    canonical: '/terms',
    languages: {
      en: '/terms',
      bn: '/terms?lang=bn',
      'x-default': '/terms'
    }
  },
  openGraph: {
    title: 'Terms of Service | Rana Systems & Security Center',
    description: 'Terms of Service, acceptable use, and refund policy for Rana Toolbox and consulting services.',
    url: `${BASE_URL}/terms-of-service`,
    type: 'website'
  }
};

export default function Page() {
  return <TermsClient />;
}

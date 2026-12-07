import type { Metadata } from 'next';
import PrivacyClient from './PrivacyClient';

const BASE_URL = 'https://toolbox-ten-omega.vercel.app';

export const metadata: Metadata = {
  title: 'Privacy Policy | প্রাইভেসি পলিসি',
  description:
    'Privacy Policy for Rana Systems & Security Center & Toolbox: zero-upload client-side processing, cookies, Google AdSense advertising disclosures, and payment security.',
  alternates: {
    canonical: '/privacy-policy',
    languages: {
      en: '/privacy-policy',
      bn: '/privacy-policy?lang=bn',
      'x-default': '/privacy-policy'
    }
  },
  openGraph: {
    title: 'Privacy Policy | Rana Systems & Security Center',
    description: 'Zero-upload client-side utility architecture, cookie policy, and data protection disclosures.',
    url: `${BASE_URL}/privacy-policy`,
    type: 'website'
  }
};

export default function Page() {
  return <PrivacyClient />;
}

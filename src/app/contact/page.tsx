import type { Metadata } from 'next';
import ContactClient from './ContactClient';

const BASE_URL = 'https://toolbox-ten-omega.vercel.app';

export const metadata: Metadata = {
  title: 'Contact Habibur Rahaman Rana | Hire a Systems & Cloud Security Specialist | যোগাযোগ',
  description:
    'Get in touch with Habibur Rahaman Rana for Azure cloud administration, Microsoft 365 endpoint security, automated patch management, and enterprise IT infrastructure support.',
  keywords: [
    'Contact Habibur Rahaman Rana',
    'Hire Systems Administrator',
    'Hire Cloud Security Engineer',
    'IT Support Specialist Bangladesh',
    'যোগাযোগ রানা',
    'সিস্টেমস ও ক্লাউড সিকিউরিটি কনসালটেশন'
  ],
  alternates: {
    canonical: '/contact',
    languages: {
      en: '/contact',
      bn: '/contact?lang=bn',
      'x-default': '/contact'
    }
  },
  openGraph: {
    title: 'Contact Habibur Rahaman Rana | Systems & Cloud Security Specialist',
    description: 'Reach out for IT operations roles, infrastructure audits, or technical consultations (EN / বাংলা).',
    url: `${BASE_URL}/contact`,
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['bn_BD']
  }
};

export default function Page() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    '@id': `${BASE_URL}/contact#contact`,
    name: 'Contact Habibur Rahaman Rana | যোগাযোগ',
    description: 'Professional contact page to hire or consult with Systems & Security Specialist Habibur Rahaman Rana.',
    url: `${BASE_URL}/contact`,
    inLanguage: ['en', 'bn'],
    mainEntity: {
      '@type': 'ContactPoint',
      contactType: 'professional support',
      email: 'hrana36@gmail.com',
      availableLanguage: ['English', 'Bengali']
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <ContactClient />
    </>
  );
}

import type { Metadata } from 'next';
import AboutClient from './AboutClient';

const BASE_URL = 'https://toolbox-ten-omega.vercel.app';

export const metadata: Metadata = {
  title: 'About Habibur Rahaman Rana | AZ-104, MD-102 & Systems Administration Experience | পরিচিতি',
  description:
    "Explore Habibur Rahaman Rana's IT experience, Microsoft certifications (AZ-104 Azure Administrator, MD-102 Endpoint Administrator), cloud deployments, and endpoint security skills in English & বাংলা.",
  keywords: [
    'About Habibur Rahaman Rana',
    'AZ-104 Certified',
    'MD-102 Certified',
    'Systems Administrator Bangladesh',
    'Gildan IT Specialist',
    'Endpoint Protection Intune SentinelOne',
    'হাবিবুর রহমান রানা পরিচিতি',
    'সিস্টেম ইঞ্জিনিয়ার অভিজ্ঞতা'
  ],
  alternates: {
    canonical: '/about',
    languages: {
      en: '/about',
      bn: '/about?lang=bn',
      'x-default': '/about'
    }
  },
  openGraph: {
    title: 'About Habibur Rahaman Rana | AZ-104 & MD-102 Systems Specialist',
    description:
      "Verified credentials, enterprise IT infrastructure experience, and cloud security dossier in English & বাংলা.",
    url: `${BASE_URL}/about`,
    type: 'profile',
    locale: 'en_US',
    alternateLocale: ['bn_BD'],
    images: [{ url: `${BASE_URL}/az-104.png`, alt: 'AZ-104 Microsoft Certified Azure Administrator Associate' }]
  }
};

export default function Page() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${BASE_URL}/about#about`,
    name: 'About Habibur Rahaman Rana | পরিচিতি',
    description:
      'Technical dossier, Microsoft certifications, and systems administration experience of Habibur Rahaman Rana.',
    url: `${BASE_URL}/about`,
    inLanguage: ['en', 'bn'],
    mainEntity: {
      '@type': 'Person',
      '@id': `${BASE_URL}/#person`,
      name: 'Habibur Rahaman Rana',
      alternateName: ['Rana', 'হাবিবুর রহমান রানা'],
      jobTitle: 'Systems Operations & Cloud Security Specialist',
      hasCredential: [
        {
          '@type': 'EducationalOccupationalCredential',
          name: 'Microsoft Certified: Azure Administrator Associate (AZ-104)',
          credentialCategory: 'Certification'
        },
        {
          '@type': 'EducationalOccupationalCredential',
          name: 'Microsoft 365 Certified: Endpoint Administrator Associate (MD-102)',
          credentialCategory: 'Certification'
        }
      ]
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <AboutClient />
    </>
  );
}

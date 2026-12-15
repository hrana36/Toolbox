import type { Metadata } from 'next';
import HomeClient from './HomeClient';

const BASE_URL = 'https://ranatoolbox.com';

export const metadata: Metadata = {
  title: 'Rana - Systems Operations, Cloud Security & Free Online Toolbox | রানা পোর্টফোলিও',
  description:
    'Portfolio of Habibur Rahaman Rana (AZ-104, Meta Front-End, Microsoft Cybersecurity): Gildan IT Operations Center, cloud security labs, and 33+ free tools including AI English Speaking Partner, Online PDF Editor, ATS Resume Checker & Bangladesh utilities in English and বাংলা.',
  keywords: [
    'Habibur Rahaman Rana',
    'Rana portfolio',
    'Systems Operations Specialist',
    'Cloud Security Engineer',
    'AZ-104',
    'MD-102',
    'Free Client-Side Toolbox',
    'SecOps Engineer Bangladesh',
    'হাবিবুর রহমান রানা',
    'সিস্টেমস ও ক্লাউড সিকিউরিটি',
    'ফ্রি অনলাইন টুলবক্স'
  ],
  alternates: {
    canonical: '/',
    languages: {
      en: '/',
      bn: '/?lang=bn',
      'x-default': '/'
    }
  },
  openGraph: {
    title: 'Rana - Systems Operations, Cloud Security & Free Online Toolbox',
    description:
      'Systems security engineering portfolio, interactive SecOps console, Microsoft credentials, and 30+ private offline utilities in English & বাংলা.',
    url: BASE_URL,
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['bn_BD'],
    images: [{ url: `${BASE_URL}/az-104.png`, alt: 'AZ-104 Microsoft Certified Azure Administrator Associate — Rana Systems Operations & Cloud Security' }]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rana - Systems Operations & Cloud Security Specialist',
    description: 'Bilingual IT operations portfolio & 30+ private client-side web utilities.',
    images: [`${BASE_URL}/az-104.png`]
  }
};

export default function Page() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${BASE_URL}/#home`,
        url: BASE_URL,
        name: 'Rana | Systems & Security Operations Center (English & বাংলা)',
        inLanguage: ['en', 'bn'],
        mainEntity: { '@id': `${BASE_URL}/#person` },
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['h1', '.hero-summary']
        }
      },
      {
        '@type': 'Person',
        '@id': `${BASE_URL}/#person`,
        name: 'Habibur Rahaman Rana',
        alternateName: ['Rana', 'হাবিবুর রহমান রানা'],
        url: BASE_URL,
        jobTitle: 'Systems & Security Operations Specialist',
        knowsLanguage: ['en', 'bn'],
        knowsAbout: [
          'IT Operations Center Management',
          'Cloud Security Engineering',
          'Endpoint Compliance Auditing',
          'Microsoft Azure Administration (AZ-104)',
          'Microsoft Cybersecurity Analyst',
          'Meta Front-End Web Development',
          'Active Directory & Entra ID Hardening',
          'SSL/TLS, DNS & Network Diagnostics'
        ],
        sameAs: [
          'https://github.com/hrana36',
          'https://www.linkedin.com/in/hrana36/'
        ]
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <HomeClient />
    </>
  );
}

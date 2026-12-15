import type { Metadata } from 'next';
import RegisterClient from './RegisterClient';

const BASE_URL = 'https://ranatoolbox.com';

export const metadata: Metadata = {
  title: 'Fresh Graduate Classes & Crash Courses Registration | ফ্রেশ গ্র্যাজুয়েট রেজিস্ট্রেশন',
  description:
    'Register for Fresh Graduate Career Launchpad live classes and crash courses in Bangladesh. Learn L1/L2 IT & cloud labs, ATS resume writing, LinkedIn optimization, spoken English, and mock interviews from industry experts.',
  keywords: [
    'fresh graduate crash course bangladesh',
    'IT job readiness classes dhaka',
    'L1 L2 IT support training bangladesh',
    'first job interview preparation course',
    'learn from industry experts bangladesh',
    'ফ্রেশ গ্র্যাজুয়েট ক্র্যাশ কোর্স',
    'প্রথম চাকরির প্রস্তুতি কোর্স বাংলাদেশ'
  ],
  alternates: {
    canonical: '/register',
    languages: {
      en: '/register',
      bn: '/register?lang=bn',
      'x-default': '/register'
    }
  },
  openGraph: {
    title: 'Fresh Graduate Career Launchpad — Live Classes & Crash Courses | Rana Toolbox',
    description:
      'Reserve your seat to prepare for your 1st industry job with live crash courses, IT/Cloud labs, and mentorship from industry experts.',
    url: `${BASE_URL}/register`,
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['bn_BD'],
    images: [`${BASE_URL}/az-104.png`]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fresh Graduate Career Launchpad — Classes & Crash Courses',
    description: 'Land your first industry job with live labs, ATS resume coaching, and expert mentorship.',
    images: [`${BASE_URL}/az-104.png`]
  }
};

export default function RegisterPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
          { '@type': 'ListItem', position: 2, name: 'Toolbox', item: `${BASE_URL}/toolbox` },
          { '@type': 'ListItem', position: 3, name: 'Fresh Graduate Registration', item: `${BASE_URL}/register` }
        ]
      },
      {
        '@type': 'Course',
        '@id': `${BASE_URL}/register#course`,
        name: 'Fresh Graduate Career Launchpad — First-Job Readiness & L1/L2 IT Bootcamp',
        description:
          'Hands-on weekend and evening crash courses for fresh graduates covering ATS resume building, LinkedIn optimization, L1/L2 IT Support & Cloud Ops labs (AD, Entra ID, M365, Azure), and mock interviews led by industry experts.',
        provider: {
          '@type': 'Person',
          name: 'Habibur Rahaman Rana',
          url: BASE_URL
        },
        inLanguage: ['en', 'bn'],
        courseMode: ['online', 'synchronous'],
        url: `${BASE_URL}/register`
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Who can enroll in Fresh Graduate Career Launchpad classes?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Fresh graduates, final-year university students, and entry-level job seekers targeting IT Support, Cloud Ops, or corporate roles with practical training from industry experts.'
            }
          },
          {
            '@type': 'Question',
            name: 'What do students learn in the crash course?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Students learn ATS resume tailoring, LinkedIn recruiter optimization, Active Directory, Microsoft 365, Entra ID, Azure basics, DNS/SSL troubleshooting, spoken English confidence, and real interview skills.'
            }
          }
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
      <RegisterClient />
    </>
  );
}

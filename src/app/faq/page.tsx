import type { Metadata } from 'next';
import FaqClient from './FaqClient';
import en from '@/locales/en.json';
import bn from '@/locales/bn.json';

const BASE_URL = 'https://toolbox-ten-omega.vercel.app';

export const metadata: Metadata = {
  title: 'FAQ — Systems Operations, Privacy & Toolbox Questions | প্রশ্নোত্তর | Rana',
  description:
    'Frequently asked questions in English and বাংলা regarding client-side PDF & ATS resume security, Bangladeshi utility tools, automated patch management, backups, and Microsoft certifications.',
  keywords: [
    'Systems Administrator FAQ',
    'PDF Tool Privacy Security',
    'Client-Side ATS Checker Security',
    'Patch Management Cycles',
    'Acronis Backups Verification',
    'সাইবার ডেক প্রশ্নোত্তর',
    'ফ্রি পিডিএফ টুল নিরাপত্তা',
    'আইটি সিস্টেমস FAQ'
  ],
  alternates: {
    canonical: '/faq',
    languages: {
      en: '/faq',
      bn: '/faq?lang=bn',
      'x-default': '/faq'
    }
  },
  openGraph: {
    title: 'FAQ — Systems Operations, Privacy & Toolbox Questions | Rana',
    description:
      'Detailed answers in English & বাংলা about zero-upload PDF/ATS tools, cloud security engineering, and IT automation.',
    url: `${BASE_URL}/faq`,
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['bn_BD']
  }
};

export default function Page() {
  const faqKeys = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] as const;

  const enEntities = faqKeys.map((n) => ({
    '@type': 'Question',
    inLanguage: 'en',
    name: en.faq[`question${n}` as keyof typeof en.faq],
    acceptedAnswer: {
      '@type': 'Answer',
      text: en.faq[`answer${n}` as keyof typeof en.faq]
    }
  }));

  const bnEntities = faqKeys.map((n) => ({
    '@type': 'Question',
    inLanguage: 'bn',
    name: bn.faq[`question${n}` as keyof typeof bn.faq],
    acceptedAnswer: {
      '@type': 'Answer',
      text: bn.faq[`answer${n}` as keyof typeof bn.faq]
    }
  }));

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
          { '@type': 'ListItem', position: 2, name: 'FAQ', item: `${BASE_URL}/faq` }
        ]
      },
      {
        '@type': 'FAQPage',
        '@id': `${BASE_URL}/faq#faq`,
        url: `${BASE_URL}/faq`,
        inLanguage: ['en', 'bn'],
        mainEntity: [...enEntities, ...bnEntities]
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <FaqClient />
    </>
  );
}

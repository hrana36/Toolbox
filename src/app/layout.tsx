import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { I18nProvider } from '@/locales/i18n';
import Header from '@/components/Header';
import LiveChatWidget from '@/components/LiveChatWidget';
import { Analytics } from '@vercel/analytics/next';

const inter = Inter({ subsets: ['latin'] });

const BASE_URL = 'https://ranatoolbox.com';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'Rana Toolbox — Free Online PDF Editor, AI Speaking Partner & Cyber Utilities',
    template: '%s | Rana Toolbox'
  },
  description:
    'Rana Toolbox (ranatoolbox.com) by Habibur Rahaman Rana (AZ-104) — 33+ free, zero-upload browser tools: AI English Speaking Partner, Online PDF Editor, Phishing Email Detector, ATS Resume Checker, Bangladesh utilities & Fresh Graduate crash courses.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon.svg', type: 'image/svg+xml' }
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }]
  },
  keywords: [
    'Rana Toolbox',
    'ranatoolbox',
    'Rana Toolbox Bangladesh',
    'Habibur Rahaman Rana',
    'Systems Operations Specialist',
    'Cloud Security Engineer',
    'AI English Speaking Partner Free',
    'Spoken English Practice Bangladesh',
    'Free Client-Side Toolbox',
    'Free Online PDF Editor No Upload',
    'ATS Resume Checker Free',
    'Merge PDF Offline Free',
    'SSL Certificate Inspector',
    'DNS Diagnostics Tool',
    'Unicode to Bijoy Converter',
    'Bangladesh Land Unit Converter',
    'Fresh Graduate Career Crash Course Bangladesh',
    'হাবিবুর রহমান রানা',
    'ফ্রি পিডিএফ এডিটর',
    'এআই স্পিকিং পার্টনার',
    'বিজয় টু ইউনিকোড কনভার্টার',
    'রেজুমে ATS চেকার',
    'চাকরির ছবির সাইজ রিসাইজার',
    'জমির পরিমাপ ক্যালকুলেটর'
  ],
  authors: [{ name: 'Habibur Rahaman Rana', url: BASE_URL }],
  creator: 'Habibur Rahaman Rana',
  publisher: 'Habibur Rahaman Rana',
  alternates: {
    canonical: '/',
    languages: {
      en: '/',
      bn: '/?lang=bn',
      'x-default': '/'
    },
    types: {
      'application/rss+xml': `${BASE_URL}/feed.xml`
    }
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || 'xETezLuRzSspKmGb20nRDhZhSTzGtEZu3F6E_IEzHCk',
    other: process.env.NEXT_PUBLIC_BING_VERIFICATION
      ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_VERIFICATION }
      : undefined
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1
    }
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['bn_BD'],
    url: BASE_URL,
    siteName: 'Rana Toolbox',
    title: 'Rana Toolbox — Free Online PDF Editor, AI Speaking Partner & Cyber Utilities',
    description:
      'Enterprise systems security labs, Azure/M365 engineering guides, and 30+ zero-upload client-side tools in English & বাংলা.',
    images: [
      {
        url: '/az-104.png',
        width: 340,
        height: 340,
        alt: 'AZ-104 Microsoft Certified Azure Administrator Associate — Habibur Rahaman Rana'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rana | Systems Operations, Cloud Security & Free Online Toolbox',
    description:
      'Bilingual IT security portfolio & 30+ private browser-side PDF, ATS Resume, Security & BD tools.',
    images: ['/az-104.png']
  },
  category: 'technology'
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${BASE_URL}/#website`,
        url: BASE_URL,
        name: 'Rana Toolbox',
        alternateName: ['ranatoolbox.com', 'Rana Toolbox Bangladesh', 'রানা টুলবক্স', 'Rana Systems & Security Center'],
        description:
          'Rana Toolbox is a bilingual (English & Bengali) free browser-native utility suite, AI English Speaking Partner, Online PDF Editor, and Cloud Security Operations Center by Habibur Rahaman Rana.',
        inLanguage: ['en', 'bn'],
        publisher: {
          '@id': `${BASE_URL}/#organization`
        }
      },
      {
        '@type': 'Organization',
        '@id': `${BASE_URL}/#organization`,
        name: 'Rana Toolbox',
        alternateName: ['ranatoolbox.com', 'রানা টুলবক্স'],
        url: BASE_URL,
        logo: {
          '@type': 'ImageObject',
          url: `${BASE_URL}/icon-192.png`,
          width: 192,
          height: 192
        },
        founder: {
          '@id': `${BASE_URL}/#person`
        },
        sameAs: [
          'https://github.com/hrana36',
          'https://github.com/hrana36/Toolbox',
          'https://www.linkedin.com/in/hrana36/'
        ]
      },
      {
        '@type': 'Person',
        '@id': `${BASE_URL}/#person`,
        name: 'Habibur Rahaman Rana',
        alternateName: ['Rana', 'হাবিবুর রহমান রানা', 'রানা'],
        url: BASE_URL,
        jobTitle: 'Systems & Security Operations Specialist',
        sameAs: [
          'https://github.com/hrana36',
          'https://github.com/hrana36/Toolbox',
          'https://www.linkedin.com/in/hrana36/'
        ],
        knowsLanguage: ['en', 'bn']
      }
    ]
  };

  return (
    <I18nProvider>
      <html lang="en" className={inter.className}>
        <head>
          <meta name="google-site-verification" content="ZLofkZdQ0Q9z_u9QvbcnlgXD9ws_ndYeUDn-t9Q2O9c" />
          <meta name="google-adsense-account" content="ca-pub-3966059394168281" />
          <script
            async
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3966059394168281"
            crossOrigin="anonymous"
          />
          <link rel="me" href="https://github.com/hrana36" />
          <link rel="me" href="https://github.com/hrana36/Toolbox" />
          <link rel="me" href="https://www.linkedin.com/in/hrana36/" />
          <link rel="alternate" type="text/plain" title="LLMs Context" href="/llms.txt" />
        </head>
        <body>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }}
          />
          <Header />
          {children}
          <LiveChatWidget />
          <Analytics />
        </body>
      </html>
    </I18nProvider>
  );
}

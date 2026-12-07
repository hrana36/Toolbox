import type { Metadata } from 'next';
import ToolboxClient from './ToolboxClient';

const BASE_URL = 'https://toolbox-ten-omega.vercel.app';

export const metadata: Metadata = {
  title: 'Free PDF & Tech Toolbox — ATS Checker, Merge PDF, Bijoy Converter, SSL Inspector | বাংলা ও ইংরেজি',
  description:
    '30+ free, 100% client-side tools with zero file uploads: ATS Resume Checker, Merge & Split PDF, JPG/Word to PDF, Unicode ↔ Bijoy Converter, Bangladesh Land Converter, Job Photo Resizer, SSL/DNS/Ping diagnostics, JSON Formatter, EMI & GPA Calculators.',
  keywords: [
    'ATS Resume Checker free',
    'Merge PDF offline client-side',
    'Split PDF online free no upload',
    'JPG to PDF converter',
    'Word to PDF converter browser',
    'Unicode to Bijoy converter',
    'Bijoy to Unicode converter',
    'Bangladesh land unit converter bigha katha shotangsho',
    'Bangladesh job photo resizer 300x300 300x80',
    'SSL Certificate Inspector',
    'DNS record lookup diagnostics',
    'Ping latency monitor',
    'JSON Formatter validator offline',
    'Base64 encoder decoder',
    'EMI calculator Bangladesh',
    'GPA CGPA calculator BD',
    'ফ্রি পিডিএফ মার্জ ও স্প্লিট',
    'বিজয় থেকে ইউনিকোড কনভার্টার',
    'ইউনিকোড থেকে বিজয়',
    'রেজুমে ATS স্কোর চেকার',
    'জমির হিসাব ক্যালকুলেটর শতাংশ কাঠা বিঘা',
    'সরকারি চাকরির ছবি রিসাইজ ৩০০x৩০০',
    'এসএসএল ও ডিএনএস চেকার'
  ],
  alternates: {
    canonical: '/toolbox',
    languages: {
      en: '/toolbox',
      bn: '/toolbox?lang=bn',
      'x-default': '/toolbox'
    }
  },
  openGraph: {
    title: 'Free PDF & Tech Toolbox — ATS Checker, PDF Tools, Bijoy, SSL & Dev Utilities',
    description:
      '100% private offline browser tools in English & বাংলা: ATS Resume Checker, PDF Merge/Split/Convert, Unicode↔Bijoy, Land Converter, SSL/DNS Inspector, and Developer Utilities.',
    url: `${BASE_URL}/toolbox`,
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['bn_BD']
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free PDF & Tech Toolbox — 30+ Client-Side Utilities (EN / বাংলা)',
    description: 'Zero-upload browser utilities for PDF, ATS Resume, Security Diagnostics, Dev Tools & Bangladesh Essentials.'
  }
};

export default function Page() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${BASE_URL}/toolbox#webpage`,
        url: `${BASE_URL}/toolbox`,
        name: 'Free PDF & Tech Toolbox — ATS Checker, PDF Utilities, Bijoy Converter & Security Diagnostics',
        description:
          'Bilingual English & Bengali privacy-first toolbox featuring ATS resume checking, local PDF editing, Bangladeshi land & text converters, developer formatters, and network security inspectors.',
        inLanguage: ['en', 'bn'],
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['h1', '.tool-description', '.faq-answer']
        }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
          { '@type': 'ListItem', position: 2, name: 'PDF & Tech Toolbox', item: `${BASE_URL}/toolbox` }
        ]
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${BASE_URL}/toolbox#software`,
        name: "Rana's Cyber Deck Toolbox (টুলবক্স)",
        alternateName: ['PDF & Tech Toolbox', 'সাইবার ডেক ফ্রি টুলবক্স'],
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any modern web browser (Windows, macOS, Linux, iOS, Android)',
        softwareVersion: '2.0.0',
        inLanguage: ['en', 'bn'],
        url: `${BASE_URL}/toolbox`,
        featureList: [
          'ATS Resume Checker (রেজুমে ও ATS স্কোর চেকার): Scan PDF, DOCX, and TXT resumes against job descriptions 100% locally in browser memory.',
          'PDF Utilities (পিডিএফ টুলস): Merge PDF, Split PDF, JPG/PNG to PDF, Word (.docx) to PDF, and reorder pages offline.',
          'Bangladeshi Essentials (বাংলাদেশি প্রয়োজনীয় টুলস): Unicode to Bijoy / Bijoy to Unicode converter, Shotangsho/Katha/Bigha land unit calculator, 300x300/300x80 govt job photo resizer, age & GPA calculator.',
          'Developer Tools: Offline JSON formatter & validator, Base64 encoder/decoder, text diff checker, QR code generator, HEX/RGB color picker.',
          'Security & Network Diagnostics: Live SSL/TLS Certificate Inspector, DNS lookup (A/MX/TXT/CNAME), HTTP Ping monitor, IP lookup, password strength & SHA/MD5 hash generator.'
        ],
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock'
        }
      },
      {
        '@type': 'FAQPage',
        '@id': `${BASE_URL}/toolbox#faq`,
        inLanguage: ['en', 'bn'],
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How does the client-side ATS Resume Checker protect candidate privacy?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: '100% of resume parsing (PDF, DOCX, or TXT) and keyword matching runs locally inside browser memory with zero server uploads, guaranteeing complete candidate privacy.'
            }
          },
          {
            '@type': 'Question',
            name: 'What PDF and Bangladesh utility tools are free in the Toolbox?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'The Toolbox includes Merge PDF, Split PDF, Page Organizer, JPG to PDF, Word to PDF, ATS Resume Checker, Unicode to Bijoy converter, Shotangsho/Katha/Bigha land converter, 300x300 BD job photo resizer, Loan EMI, and GPA calculator — all free and offline.'
            }
          },
          {
            '@type': 'Question',
            name: 'ইউনিকোড থেকে বিজয় কনভার্টার ও পিডিএফ টুলস কি সম্পূর্ণ নিরাপদ এবং ফ্রি?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'হ্যাঁ। সাইবার ডেক টুলবক্সের সব পিডিএফ (মার্জ, স্প্লিট, ছবি/ওয়ার্ড টু পিডিএফ), ইউনিকোড-বিজয় কনভার্টার, চাকরির ছবি রিসাইজার, জমির হিসাব এবং ATS রেজুমে চেকার সম্পূর্ণ বিনামূল্যে আপনার ব্রাউজারের ভেতরেই কাজ করে; কোনো ফাইল সার্ভারে আপলোড হয় না।'
            }
          },
          {
            '@type': 'Question',
            name: 'Can I inspect active SSL certificates and DNS records using the Security panel?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. The Security panel provides an SSL/TLS Certificate Inspector showing certificate chains, issuer details, and expiry dates, alongside DNS record lookup, IP lookup, Ping latency monitor, Password Generator, and Hash Generator.'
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
      <ToolboxClient />
    </>
  );
}

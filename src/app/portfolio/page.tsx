import type { Metadata } from 'next';
import PortfolioClient from './PortfolioClient';
import { labsData } from '@/data/labs';

const BASE_URL = 'https://toolbox-ten-omega.vercel.app';

export const metadata: Metadata = {
  title: 'Portfolio & SecOps Labs — Network Segmentation, AD Security, SIEM & Cloud Hardening | পোর্টফোলিও',
  description:
    "Browse Habibur Rahaman Rana's interactive SecOps terminal portfolio and 12 infrastructure security lab configurations covering pfSense VLANs, Active Directory hardening, SIEM, containers, and patching.",
  keywords: [
    'Rana portfolio',
    'IT Ops Projects',
    'SecOps Lab Walkthroughs',
    'Active Directory Security Lab',
    'Network Segmentation pfSense',
    'SIEM Implementation Guide',
    'আইটি পোর্টফোলিও ও ল্যাব'
  ],
  alternates: {
    canonical: '/portfolio',
    languages: {
      en: '/portfolio',
      bn: '/portfolio?lang=bn',
      'x-default': '/portfolio'
    }
  },
  openGraph: {
    title: 'Portfolio & SecOps Labs | Active Infrastructure & Security Demos',
    description:
      'Interactive SecOps console, Microsoft certifications, and 12 hands-on cloud & network security lab walkthroughs.',
    url: `${BASE_URL}/portfolio`,
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['bn_BD']
  }
};

export default function Page() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${BASE_URL}/portfolio#portfolio`,
    name: "Rana's Systems Operations & SecOps Labs Portfolio",
    description: 'Interactive SecOps terminal console and 12 infrastructure security lab guides.',
    url: `${BASE_URL}/portfolio`,
    inLanguage: ['en', 'bn'],
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: Object.values(labsData).map((lab, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: lab.title,
        url: `${BASE_URL}/portfolio/projects/${lab.slug}`
      }))
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <PortfolioClient />
    </>
  );
}

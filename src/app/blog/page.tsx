import type { Metadata } from 'next';
import BlogClient from './BlogClient';
import { blogPosts } from '@/data/blog';

const BASE_URL = 'https://toolbox-ten-omega.vercel.app';

export const metadata: Metadata = {
  title: 'Security Blog & IT Runbooks — Azure, Entra ID, Active Directory, eBPF, DMARC | ব্লগ ও টিপস',
  description:
    'Technical IT security guides, troubleshooting runbooks, and infrastructure engineering articles covering Microsoft Entra ID, M365, Active Directory hardening, Cloud IAM, eBPF, Post-Quantum TLS, and SIEM.',
  keywords: [
    'Systems Admin Blog',
    'IT Security Runbooks',
    'Microsoft Entra ID Graph API Auditing',
    'Active Directory CIS Hardening',
    'SPF DKIM DMARC Troubleshooting',
    'eBPF Container Security',
    'LLM RAG Guardrails',
    'আইটি সিকিউরিটি ব্লগ',
    'সাইবার সিকিউরিটি টিপস ও গাইড'
  ],
  alternates: {
    canonical: '/blog',
    languages: {
      en: '/blog',
      bn: '/blog?lang=bn',
      'x-default': '/blog'
    }
  },
  openGraph: {
    title: 'Security Blog & IT Runbooks | Systems Operations & Cloud Security',
    description:
      '12 practical IT security guides and engineering runbooks on Azure, M365, Active Directory, eBPF, Email Auth, and SecOps.',
    url: `${BASE_URL}/blog`,
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['bn_BD']
  }
};

export default function Page() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${BASE_URL}/blog#blog`,
    name: "Rana's Systems Operations & Security Blog",
    description: 'Technical guides and engineering runbooks on cloud security, identity governance, and IT operations.',
    url: `${BASE_URL}/blog`,
    inLanguage: ['en', 'bn'],
    blogPost: blogPosts.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      datePublished: post.date,
      url: `${BASE_URL}/blog/${post.slug}`,
      articleSection: post.category,
      author: { '@id': `${BASE_URL}/#person` }
    }))
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <BlogClient />
    </>
  );
}

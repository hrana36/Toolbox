import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TOOL_CATALOG } from '@/data/toolsCatalog';
import ToolboxClient from '@/app/toolbox/ToolboxClient';
import ToolSeoSection from './ToolSeoSection';

const BASE_URL = 'https://ranatoolbox.com';

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  return TOOL_CATALOG.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const tool = TOOL_CATALOG.find((t) => t.slug === slug);

  if (!tool) {
    return {
      title: 'Tool Not Found | Rana Toolbox',
      description: 'Requested utility tool was not found.'
    };
  }

  const url = `${BASE_URL}/tools/${tool.slug}`;

  return {
    title: `${tool.seoTitleEn} | ${tool.labelBn}`,
    description: `${tool.seoDescEn} ${tool.seoDescBn}`,
    keywords: [
      ...tool.keywords,
      tool.labelEn,
      tool.labelBn,
      'zero upload client-side tool',
      'Rana Toolbox',
      'ranatoolbox.com'
    ],
    alternates: {
      canonical: `/tools/${tool.slug}`,
      languages: {
        en: `/tools/${tool.slug}`,
        bn: `/tools/${tool.slug}?lang=bn`,
        'x-default': `/tools/${tool.slug}`
      }
    },
    openGraph: {
      title: tool.seoTitleEn,
      description: tool.seoDescEn,
      url,
      type: 'website',
      locale: 'en_US',
      alternateLocale: ['bn_BD']
    },
    twitter: {
      card: 'summary_large_image',
      title: tool.seoTitleEn,
      description: tool.seoDescEn
    }
  };
}

export default async function ToolLandingPage({ params }: { params: Params }) {
  const { slug } = await params;
  const tool = TOOL_CATALOG.find((t) => t.slug === slug);

  if (!tool) {
    notFound();
  }

  const pageUrl = `${BASE_URL}/tools/${tool.slug}`;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
          { '@type': 'ListItem', position: 2, name: 'All Tools', item: `${BASE_URL}/tools` },
          { '@type': 'ListItem', position: 3, name: tool.labelEn, item: pageUrl }
        ]
      },
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: tool.seoTitleEn,
        description: tool.seoDescEn,
        inLanguage: ['en', 'bn'],
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['h1', '.tool-description', '.faq-answer']
        }
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${pageUrl}#app`,
        name: `${tool.labelEn} (${tool.labelBn})`,
        description: tool.seoDescEn,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any modern web browser',
        url: pageUrl,
        inLanguage: ['en', 'bn'],
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock'
        }
      },
      {
        '@type': 'HowTo',
        '@id': `${pageUrl}#howto`,
        name: `How to use ${tool.labelEn}`,
        description: tool.seoDescEn,
        inLanguage: ['en', 'bn'],
        step: tool.stepsEn.map((stepText, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: `Step ${idx + 1}`,
          text: stepText
        }))
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        inLanguage: ['en', 'bn'],
        mainEntity: [
          ...tool.faqs.map((f) => ({
            '@type': 'Question',
            inLanguage: 'en',
            name: f.qEn,
            acceptedAnswer: { '@type': 'Answer', text: f.aEn }
          })),
          ...tool.faqs.map((f) => ({
            '@type': 'Question',
            inLanguage: 'bn',
            name: f.qBn,
            acceptedAnswer: { '@type': 'Answer', text: f.aBn }
          }))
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
      <ToolboxClient
        initialTab={tool.tab}
        initialSub={tool.sub}
        customHeading={{ en: tool.labelEn, bn: tool.labelBn }}
        customSubtitle={{ en: tool.seoDescEn, bn: tool.seoDescBn }}
        customTitle={{ en: `${tool.seoTitleEn} | Rana`, bn: `${tool.seoTitleBn} | রানা` }}
        seoContent={<ToolSeoSection tool={tool} />}
      />
    </>
  );
}

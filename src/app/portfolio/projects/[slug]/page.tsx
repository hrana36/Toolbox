import type { Metadata } from 'next';
import { labsData } from '@/data/labs';
import LabDetailClient from './LabDetailClient';

const BASE_URL = 'https://toolbox-ten-omega.vercel.app';

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  return Object.keys(labsData).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const lab = labsData[slug];

  if (!lab) {
    return {
      title: 'Lab Not Found | Portfolio',
      description: 'The requested security laboratory environment does not exist.'
    };
  }

  const url = `${BASE_URL}/portfolio/projects/${lab.slug}`;

  return {
    title: `${lab.title} (${lab.category} Lab)`,
    description: `${lab.description} Technologies: ${lab.tech.join(', ')}. Step-by-step SecOps walkthrough by Habibur Rahaman Rana.`,
    keywords: [...lab.tech, lab.category, 'SecOps Lab', 'IT Infrastructure Guide', 'Habibur Rahaman Rana'],
    alternates: {
      canonical: `/portfolio/projects/${lab.slug}`,
      languages: {
        en: `/portfolio/projects/${lab.slug}`,
        bn: `/portfolio/projects/${lab.slug}?lang=bn`,
        'x-default': `/portfolio/projects/${lab.slug}`
      }
    },
    openGraph: {
      title: `${lab.title} | SecOps Lab`,
      description: lab.description,
      url,
      type: 'article'
    }
  };
}

export default async function Page({ params }: { params: Params }) {
  const { slug } = await params;
  const lab = labsData[slug];

  const schema = lab
    ? {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
              { '@type': 'ListItem', position: 2, name: 'Portfolio', item: `${BASE_URL}/portfolio` },
              { '@type': 'ListItem', position: 3, name: lab.title, item: `${BASE_URL}/portfolio/projects/${lab.slug}` }
            ]
          },
          {
            '@type': 'HowTo',
            '@id': `${BASE_URL}/portfolio/projects/${lab.slug}#howto`,
            name: lab.title,
            description: lab.description,
            inLanguage: ['en', 'bn'],
            step: lab.steps.map((step, idx) => ({
              '@type': 'HowToStep',
              position: idx + 1,
              name: step.title,
              text: step.description
            }))
          }
        ]
      }
    : null;

  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      )}
      <LabDetailClient slug={slug} />
    </>
  );
}

import type { Metadata } from 'next';
import { blogPosts } from '@/data/blog';
import BlogPostClient from './BlogPostClient';

const BASE_URL = 'https://toolbox-ten-omega.vercel.app';

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return {
      title: 'Article Not Found | Blog',
      description: 'The requested technical guide or IT security runbook could not be found.'
    };
  }

  const url = `${BASE_URL}/blog/${post.slug}`;

  return {
    title: `${post.title} | IT Security Blog`,
    description: `${post.excerpt} — Step-by-step IT & SecOps guide by Habibur Rahaman Rana.`,
    keywords: [post.category, post.title, 'IT Security Guide', 'Systems Administration', 'Habibur Rahaman Rana', 'সাইবার সিকিউরিটি গাইড'],
    alternates: {
      canonical: `/blog/${post.slug}`,
      languages: {
        en: `/blog/${post.slug}`,
        bn: `/blog/${post.slug}?lang=bn`,
        'x-default': `/blog/${post.slug}`
      }
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url,
      type: 'article',
      publishedTime: post.date,
      authors: ['Habibur Rahaman Rana'],
      section: post.category
    }
  };
}

export default async function Page({ params }: { params: Params }) {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);

  const schema = post
    ? {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
              { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BASE_URL}/blog` },
              { '@type': 'ListItem', position: 3, name: post.title, item: `${BASE_URL}/blog/${post.slug}` }
            ]
          },
          {
            '@type': 'TechArticle',
            '@id': `${BASE_URL}/blog/${post.slug}#article`,
            headline: post.title,
            description: post.excerpt,
            articleBody: post.content,
            datePublished: post.date,
            dateModified: post.date,
            articleSection: post.category,
            url: `${BASE_URL}/blog/${post.slug}`,
            inLanguage: ['en', 'bn'],
            author: { '@id': `${BASE_URL}/#person` },
            publisher: { '@id': `${BASE_URL}/#person` },
            speakable: {
              '@type': 'SpeakableSpecification',
              cssSelector: ['h1', 'article']
            }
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
      <BlogPostClient slug={slug} />
    </>
  );
}

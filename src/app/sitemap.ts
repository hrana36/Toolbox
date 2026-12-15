import { MetadataRoute } from 'next';
import { blogPosts } from '@/data/blog';
import { labsData } from '@/data/labs';
import { TOOL_CATALOG } from '@/data/toolsCatalog';

const BASE_URL = 'https://ranatoolbox.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    { path: '', priority: 1.0, changeFrequency: 'weekly' as const },
    { path: '/toolbox', priority: 0.95, changeFrequency: 'weekly' as const },
    { path: '/tools', priority: 0.95, changeFrequency: 'weekly' as const },
    { path: '/register', priority: 0.85, changeFrequency: 'weekly' as const },
    { path: '/blog', priority: 0.85, changeFrequency: 'weekly' as const },
    { path: '/faq', priority: 0.85, changeFrequency: 'weekly' as const },
    { path: '/about', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/portfolio', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/contact', priority: 0.75, changeFrequency: 'monthly' as const },
    { path: '/privacy-policy', priority: 0.4, changeFrequency: 'yearly' as const },
    { path: '/terms', priority: 0.4, changeFrequency: 'yearly' as const },
    { path: '/terms-of-service', priority: 0.4, changeFrequency: 'yearly' as const },
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map(({ path, priority, changeFrequency }) => {
    const url = `${BASE_URL}${path}`;
    return {
      url,
      lastModified: new Date(),
      changeFrequency,
      priority,
      alternates: {
        languages: {
          en: url,
          bn: `${url}${path.includes('?') ? '&' : '?'}lang=bn`,
        },
      },
    };
  });

  const toolEntries: MetadataRoute.Sitemap = TOOL_CATALOG.map((tool) => {
    const url = `${BASE_URL}/tools/${tool.slug}`;
    return {
      url,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
      alternates: {
        languages: {
          en: url,
          bn: `${url}?lang=bn`,
        },
      },
    };
  });

  const blogEntries: MetadataRoute.Sitemap = blogPosts.map((post) => {
    const url = `${BASE_URL}/blog/${post.slug}`;
    return {
      url,
      lastModified: new Date(post.date),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
      alternates: {
        languages: {
          en: url,
          bn: `${url}?lang=bn`,
        },
      },
    };
  });

  const labEntries: MetadataRoute.Sitemap = Object.keys(labsData).map((slug) => {
    const url = `${BASE_URL}/portfolio/projects/${slug}`;
    return {
      url,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.75,
      alternates: {
        languages: {
          en: url,
          bn: `${url}?lang=bn`,
        },
      },
    };
  });

  return [...staticEntries, ...toolEntries, ...blogEntries, ...labEntries];
}

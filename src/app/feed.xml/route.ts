import { blogPosts } from '@/data/blog';
import { labsData } from '@/data/labs';
import { TOOL_CATALOG } from '@/data/toolsCatalog';

const BASE_URL = 'https://ranatoolbox.com';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const blogItems = blogPosts.map((post) => {
    const link = `${BASE_URL}/blog/${post.slug}`;
    return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <category>${escapeXml(post.category)}</category>
      <description>${escapeXml(post.excerpt)}</description>
    </item>`;
  });

  const labItems = Object.values(labsData).map((lab) => {
    const link = `${BASE_URL}/portfolio/projects/${lab.slug}`;
    return `
    <item>
      <title>${escapeXml(`${lab.title} (${lab.category} Lab)`)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${new Date('2026-11-01').toUTCString()}</pubDate>
      <category>${escapeXml(lab.category)}</category>
      <description>${escapeXml(lab.description)}</description>
    </item>`;
  });

  const toolboxItems = TOOL_CATALOG.map((tool) => {
    const link = `${BASE_URL}/tools/${tool.slug}`;
    return `
    <item>
      <title>${escapeXml(`${tool.labelEn} — ${tool.labelBn}`)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${new Date('2026-12-13').toUTCString()}</pubDate>
      <category>${escapeXml(tool.tab.replace('_', ' '))}</category>
      <description>${escapeXml(tool.seoDescEn)}</description>
    </item>`;
  });

  const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Rana | Systems &amp; Security Center &amp; Free Toolbox (EN / বাংলা)</title>
    <link>${BASE_URL}</link>
    <atom:link href="${BASE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Bilingual IT operations, cybersecurity runbooks, hands-on SecOps labs, and 31 private client-side PDF, ATS Resume &amp; BD utilities by Habibur Rahaman Rana.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${[...toolboxItems, ...blogItems, ...labItems].join('')}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400'
    }
  });
}

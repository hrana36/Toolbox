import { blogPosts } from '@/data/blog';
import { labsData } from '@/data/labs';

const BASE_URL = 'https://toolbox-ten-omega.vercel.app';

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

  const toolboxItems = [
    {
      title: 'Free Client-Side ATS Resume Checker (রেজুমে ATS চেকার)',
      link: `${BASE_URL}/toolbox?tab=pdf&amp;sub=ats_checker`,
      category: 'Career & PDF Utilities',
      description: '100% private client-side ATS Resume Scanner comparing PDF, DOCX, and TXT resumes against job descriptions in English and Bengali.'
    },
    {
      title: 'Offline PDF Merge, Split, JPG to PDF & Word to PDF (ফ্রি পিডিএফ টুলস)',
      link: `${BASE_URL}/toolbox?tab=pdf&amp;sub=merge`,
      category: 'PDF Utilities',
      description: 'Merge, split, reorder, and convert JPG or DOCX files to PDF locally inside your browser with zero server uploads.'
    },
    {
      title: 'Unicode ↔ Bijoy Converter, BD Land Calculator & Job Photo Resizer',
      link: `${BASE_URL}/toolbox?tab=dev_tools&amp;sub=unicode`,
      category: 'Bangladesh Utilities',
      description: 'Convert Unicode to Bijoy ANSI (বিজয় টু ইউনিকোড), calculate Shotangsho/Katha/Bigha land area, and resize 300x300 BD job photos locally.'
    },
    {
      title: 'Live SSL/TLS Inspector, DNS Diagnostics & Ping Monitor',
      link: `${BASE_URL}/toolbox?tab=security&amp;sub=ssl`,
      category: 'Security Diagnostics',
      description: 'Inspect live TLS certificate chains, query DNS records (A, AAAA, MX, TXT, CNAME), check latency, and generate strong passwords.'
    }
  ].map(
    (item) => `
    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${item.link}</link>
      <guid isPermaLink="true">${item.link}</guid>
      <pubDate>${new Date('2026-12-01').toUTCString()}</pubDate>
      <category>${escapeXml(item.category)}</category>
      <description>${escapeXml(item.description)}</description>
    </item>`
  );

  const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Rana | Systems &amp; Security Center &amp; Free Toolbox (EN / বাংলা)</title>
    <link>${BASE_URL}</link>
    <atom:link href="${BASE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Bilingual IT operations, cybersecurity runbooks, hands-on SecOps labs, and 30+ private client-side PDF, ATS Resume &amp; BD utilities by Habibur Rahaman Rana.</description>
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

import { NextResponse } from 'next/server';
import { blogPosts } from '@/data/blog';
import { labsData } from '@/data/labs';
import { TOOL_CATALOG } from '@/data/toolsCatalog';

const HOST = 'ranatoolbox.com';
const BASE_URL = `https://${HOST}`;
const INDEXNOW_KEY = 'rana7f9b2c4e8a1d3e5f';

function getAllSiteUrls(): string[] {
  const staticUrls = [
    BASE_URL,
    `${BASE_URL}/toolbox`,
    `${BASE_URL}/tools`,
    `${BASE_URL}/blog`,
    `${BASE_URL}/faq`,
    `${BASE_URL}/about`,
    `${BASE_URL}/portfolio`,
    `${BASE_URL}/contact`,
    `${BASE_URL}/privacy-policy`,
    `${BASE_URL}/terms`
  ];
  const toolUrls = TOOL_CATALOG.map((t) => `${BASE_URL}/tools/${t.slug}`);
  const blogUrls = blogPosts.map((p) => `${BASE_URL}/blog/${p.slug}`);
  const labUrls = Object.keys(labsData).map((slug) => `${BASE_URL}/portfolio/projects/${slug}`);
  return [...staticUrls, ...toolUrls, ...blogUrls, ...labUrls];
}

export async function POST(request: Request) {
  const expectedSecret = process.env.INDEXNOW_SECRET;
  if (expectedSecret) {
    const provided = request.headers.get('x-indexnow-secret');
    if (provided !== expectedSecret) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }
  }

  const urlList = getAllSiteUrls();
  const payload = {
    host: HOST,
    key: INDEXNOW_KEY,
    keyLocation: `${BASE_URL}/${INDEXNOW_KEY}.txt`,
    urlList
  };

  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload)
    });

    return NextResponse.json({
      ok: res.ok,
      status: res.status,
      submittedCount: urlList.length,
      keyLocation: payload.keyLocation
    });
  } catch (error: any) {
    return NextResponse.json(
      { ok: false, error: error?.message || 'IndexNow submission failed' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    protocol: 'IndexNow',
    keyLocation: `${BASE_URL}/${INDEXNOW_KEY}.txt`,
    urlCount: getAllSiteUrls().length,
    usage: 'Send a POST request to /api/indexnow to notify Bing, Yandex, DuckDuckGo, and Naver of all site URLs.'
  });
}

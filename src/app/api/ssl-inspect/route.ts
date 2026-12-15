import { NextResponse } from 'next/server';
import { inspectPublicTls } from '@/utils/networkProbes';
import { checkRateLimit, getClientIp } from '@/utils/rateLimit';

export async function GET(request: Request) {
  const limit = checkRateLimit('ssl-inspect', getClientIp(request), 40, 5 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please try again in a few minutes.' },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const domain = (searchParams.get('domain') || '').trim();

  return inspectPublicTls(domain);
}

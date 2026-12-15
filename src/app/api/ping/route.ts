import { NextResponse } from 'next/server';
import { probePublicTcp } from '@/utils/networkProbes';
import { checkRateLimit, getClientIp } from '@/utils/rateLimit';

export async function GET(request: Request) {
  const limit = checkRateLimit('ping', getClientIp(request), 60, 5 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please wait a moment before probing again.' },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const host = (searchParams.get('host') || '').trim();
  const portParam = Number(searchParams.get('port') || '443');

  return probePublicTcp(host, portParam);
}

import { NextResponse } from 'next/server';
import { inspectPublicTls, probePublicTcp } from '@/utils/networkProbes';
import { checkRateLimit, getClientIp } from '@/utils/rateLimit';

export async function POST(request: Request) {
  const limit = checkRateLimit('net-probe', getClientIp(request), 60, 5 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please wait a moment before probing again.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const mode = body?.mode === 'tls' ? 'tls' : 'tcp';
    const target = String(body?.target || '').trim();

    if (mode === 'tls') {
      return await inspectPublicTls(target);
    }

    const portParam = Number(body?.port || 443);
    return await probePublicTcp(target, portParam);
  } catch {
    return NextResponse.json({ error: 'Invalid probe request' }, { status: 400 });
  }
}

import { NextResponse } from 'next/server';
import net from 'net';

const PRIVATE_HOST_REGEX = /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.|::1$|fc00:|fe80:|172\.(1[6-9]|2\d|3[01])\.)/i;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  let host = (searchParams.get('host') || '').trim();
  const portParam = Number(searchParams.get('port') || '443');

  if (!host) {
    return NextResponse.json({ error: 'Host parameter is required' }, { status: 400 });
  }

  // Strip protocol, path, and trailing port if provided in host string
  host = host.replace(/^https?:\/\//i, '').split('/')[0].split(':')[0].trim();

  if (!host || PRIVATE_HOST_REGEX.test(host)) {
    return NextResponse.json(
      { error: 'Private, loopback, or link-local hosts are not permitted' },
      { status: 400 }
    );
  }

  const port = Number.isInteger(portParam) && portParam >= 1 && portParam <= 65535 ? portParam : 443;

  return new Promise<Response>((resolve) => {
    const start = performance.now();
    const socket = new net.Socket();
    let settled = false;

    const finish = (payload: Record<string, unknown>, status = 200) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(NextResponse.json(payload, { status }));
    };

    socket.setTimeout(5000);

    socket.connect(port, host, () => {
      const latencyMs = Math.max(1, Math.round(performance.now() - start));
      finish({ reachable: true, host, port, latencyMs });
    });

    socket.on('timeout', () => {
      finish({ reachable: false, host, port, latencyMs: null, error: 'Connection timed out (5000ms)' });
    });

    socket.on('error', (err) => {
      finish({ reachable: false, host, port, latencyMs: null, error: err.message });
    });
  });
}

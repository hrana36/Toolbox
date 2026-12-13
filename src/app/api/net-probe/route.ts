import { NextResponse } from 'next/server';
import net from 'net';
import tls from 'tls';

const PRIVATE_HOST_REGEX =
  /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.|::1$|fc00:|fe80:|172\.(1[6-9]|2\d|3[01])\.)/i;

function normalizeHost(raw: string): string {
  return raw.replace(/^https?:\/\//i, '').split('/')[0].split(':')[0].trim();
}

function runTcpProbe(host: string, port: number): Promise<Response> {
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

function runTlsInspect(host: string): Promise<Response> {
  return new Promise<Response>((resolve) => {
    const socket = tls.connect(
      {
        host,
        port: 443,
        servername: host,
        rejectUnauthorized: false
      },
      () => {
        const cert = socket.getPeerCertificate(true);
        socket.destroy();

        if (!cert || Object.keys(cert).length === 0) {
          resolve(NextResponse.json({ error: 'No certificate found' }, { status: 404 }));
          return;
        }

        const pub = cert.pubkey as { bits?: number; type?: string } | undefined;
        resolve(
          NextResponse.json({
            subject: cert.subject,
            issuer: cert.issuer,
            valid_from: cert.valid_from,
            valid_to: cert.valid_to,
            serialNumber: cert.serialNumber,
            fingerprint256: cert.fingerprint256 || cert.fingerprint,
            bits: pub?.bits || 'N/A',
            type: pub?.type || 'N/A'
          })
        );
      }
    );

    socket.setTimeout(8000);
    socket.on('timeout', () => {
      socket.destroy();
      resolve(NextResponse.json({ error: 'Connection timeout' }, { status: 504 }));
    });

    socket.on('error', (err) => {
      socket.destroy();
      resolve(NextResponse.json({ error: `Connection failed: ${err.message}` }, { status: 500 }));
    });
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const mode = body?.mode === 'tls' ? 'tls' : 'tcp';
    const host = normalizeHost(String(body?.target || ''));

    if (!host) {
      return NextResponse.json({ error: 'Target host is required' }, { status: 400 });
    }
    if (PRIVATE_HOST_REGEX.test(host)) {
      return NextResponse.json(
        { error: 'Private, loopback, or link-local hosts are not permitted' },
        { status: 400 }
      );
    }

    if (mode === 'tls') {
      return await runTlsInspect(host);
    }

    const portParam = Number(body?.port || 443);
    const port = Number.isInteger(portParam) && portParam >= 1 && portParam <= 65535 ? portParam : 443;
    return await runTcpProbe(host, port);
  } catch {
    return NextResponse.json({ error: 'Invalid probe request' }, { status: 400 });
  }
}

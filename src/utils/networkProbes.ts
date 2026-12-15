import { NextResponse } from 'next/server';
import net from 'net';
import tls from 'tls';
import { validateAndResolvePublicHost } from './networkSecurity';

/**
 * Executes a guarded TCP port connectivity and latency probe against a validated public host.
 */
export async function probePublicTcp(rawHost: string, portParam: number): Promise<Response> {
  const resolved = await validateAndResolvePublicHost(rawHost);
  if (!resolved.ok) {
    return NextResponse.json({ error: resolved.error }, { status: resolved.status });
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

    socket.connect({ port, host: resolved.resolvedIp, family: resolved.family }, () => {
      const latencyMs = Math.max(1, Math.round(performance.now() - start));
      finish({ reachable: true, host: resolved.host, port, latencyMs });
    });

    socket.on('timeout', () => {
      finish({
        reachable: false,
        host: resolved.host,
        port,
        latencyMs: null,
        error: 'Connection timed out (5000ms)'
      });
    });

    socket.on('error', (err) => {
      finish({
        reachable: false,
        host: resolved.host,
        port,
        latencyMs: null,
        error: err.message
      });
    });
  });
}

/**
 * Executes a guarded TLS certificate inspection against a validated public host.
 */
export async function inspectPublicTls(rawHost: string): Promise<Response> {
  const resolved = await validateAndResolvePublicHost(rawHost);
  if (!resolved.ok) {
    return NextResponse.json({ error: resolved.error }, { status: resolved.status });
  }

  return new Promise<Response>((resolve) => {
    const socket = tls.connect(
      {
        host: resolved.resolvedIp,
        port: 443,
        servername: resolved.host,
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

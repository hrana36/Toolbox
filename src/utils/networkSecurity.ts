import dns from 'dns/promises';
import net from 'net';

const BLOCKED_HOSTNAME_SUFFIXES = [
  'localhost',
  '.localhost',
  '.local',
  '.internal',
  '.localdomain',
  '.home.arpa',
  '.corp',
  '.lan'
];

const HOSTNAME_REGEX =
  /^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;

export function normalizeTargetHost(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\//i, '')
    .split('/')[0]
    .split('?')[0]
    .replace(/^\[(.*)\](?::\d+)?$/, '$1')
    .split(':')[0]
    .replace(/\.+$/, '')
    .toLowerCase();
}

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8 "this network"
  if (a === 10) return true; // 10.0.0.0/8 RFC1918
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 RFC1918
  if (a === 192 && b === 0 && parts[2] === 0) return true; // 192.0.0.0/24 IETF protocol
  if (a === 192 && b === 0 && parts[2] === 2) return true; // 192.0.2.0/24 TEST-NET-1
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 RFC1918
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 benchmarking
  if (a === 198 && b === 51 && parts[2] === 100) return true; // TEST-NET-2
  if (a === 203 && b === 0 && parts[2] === 113) return true; // TEST-NET-3
  if (a >= 224) return true; // multicast & reserved
  return false;
}

function isPrivateOrReservedIp(ip: string): boolean {
  const version = net.isIP(ip);
  if (version === 4) {
    return isPrivateOrReservedIpv4(ip);
  }
  if (version === 6) {
    const normalized = ip.toLowerCase();
    if (normalized === '::' || normalized === '::1') return true;
    if (normalized.startsWith('::ffff:')) {
      const v4 = normalized.slice(7);
      if (net.isIP(v4) === 4) return isPrivateOrReservedIpv4(v4);
      return true;
    }
    if (/^(fc|fd)[0-9a-f]{2}:/.test(normalized)) return true; // Unique local fc00::/7
    if (/^fe[89ab][0-9a-f]:/.test(normalized)) return true; // Link-local fe80::/10
    if (/^ff[0-9a-f]{2}:/.test(normalized)) return true; // Multicast ff00::/8
    return false;
  }
  return true;
}

export type ResolvedPublicHost =
  | { ok: true; host: string; resolvedIp: string; family: 4 | 6 }
  | { ok: false; error: string; status: number };

/**
 * Validates and DNS-resolves a user-supplied host before outbound probes to prevent SSRF and DNS rebinding.
 */
export async function validateAndResolvePublicHost(rawHost: string): Promise<ResolvedPublicHost> {
  const host = normalizeTargetHost(rawHost);
  if (!host) {
    return { ok: false, error: 'Target host is required', status: 400 };
  }

  if (BLOCKED_HOSTNAME_SUFFIXES.some((s) => host === s || host.endsWith(s))) {
    return { ok: false, error: 'Private, loopback, or internal hosts are not permitted', status: 400 };
  }

  // Literal IP check
  const literalVersion = net.isIP(host);
  if (literalVersion === 4 || literalVersion === 6) {
    if (isPrivateOrReservedIp(host)) {
      return { ok: false, error: 'Private, loopback, or link-local IP addresses are not permitted', status: 400 };
    }
    return { ok: true, host, resolvedIp: host, family: literalVersion };
  }

  // Block integer/hex/octal obfuscated IP literals like 2130706433 or 0x7f000001
  if (/^(0x[0-9a-f]+|0[0-7]+|\d+)$/i.test(host) || !HOSTNAME_REGEX.test(host)) {
    return { ok: false, error: 'Invalid public hostname or IP address', status: 400 };
  }

  try {
    const records = await dns.lookup(host, { all: true });
    if (!records || records.length === 0) {
      return { ok: false, error: 'DNS resolution returned no addresses', status: 400 };
    }
    for (const rec of records) {
      if (isPrivateOrReservedIp(rec.address)) {
        return {
          ok: false,
          error: 'Target resolved to a private or restricted IP range',
          status: 400
        };
      }
    }
    const preferred = records.find((r) => r.family === 4) || records[0];
    return {
      ok: true,
      host,
      resolvedIp: preferred.address,
      family: preferred.family === 6 ? 6 : 4
    };
  } catch {
    return { ok: false, error: 'Unable to resolve target hostname', status: 400 };
  }
}

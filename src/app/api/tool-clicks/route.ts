import { NextResponse } from 'next/server';
import { TOOL_CATALOG } from '@/data/toolsCatalog';

const VALID_IDS = new Set(TOOL_CATALOG.map((t) => t.id));
const memoryCounts: Record<string, number> = {};

const KV_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const HASH_KEY = 'rana:toolbox:clicks';

async function readGlobalCounts(): Promise<Record<string, number>> {
  if (KV_URL && KV_TOKEN) {
    try {
      const res = await fetch(`${KV_URL}/hgetall/${HASH_KEY}`, {
        headers: { Authorization: `Bearer ${KV_TOKEN}` },
        cache: 'no-store'
      });
      if (res.ok) {
        const data = await res.json();
        const result: Record<string, number> = {};
        if (Array.isArray(data?.result)) {
          for (let i = 0; i < data.result.length - 1; i += 2) {
            const key = String(data.result[i]);
            const val = Number(data.result[i + 1]) || 0;
            if (VALID_IDS.has(key)) result[key] = val;
          }
          return result;
        }
      }
    } catch {
      // Fallback to in-memory map
    }
  }
  return { ...memoryCounts };
}

async function incrementGlobalCount(toolId: string): Promise<number> {
  memoryCounts[toolId] = (memoryCounts[toolId] || 0) + 1;
  if (KV_URL && KV_TOKEN) {
    try {
      const res = await fetch(`${KV_URL}/hincrby/${HASH_KEY}/${encodeURIComponent(toolId)}/1`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${KV_TOKEN}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data?.result === 'number') {
          memoryCounts[toolId] = data.result;
          return data.result;
        }
      }
    } catch {
      // Keep memory count fallback
    }
  }
  return memoryCounts[toolId];
}

export async function GET() {
  const counts = await readGlobalCounts();
  return NextResponse.json({ ok: true, counts });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const toolId = typeof body?.toolId === 'string' ? body.toolId.trim() : '';
    if (!VALID_IDS.has(toolId)) {
      return NextResponse.json({ ok: false, error: 'Invalid toolId' }, { status: 400 });
    }
    const count = await incrementGlobalCount(toolId);
    return NextResponse.json({ ok: true, toolId, count });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 });
  }
}

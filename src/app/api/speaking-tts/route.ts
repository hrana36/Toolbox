import { NextResponse } from 'next/server';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { checkRateLimit, getClientIp } from '@/utils/rateLimit';

const ALLOWED_VOICES = new Set([
  'en-US-AriaNeural',
  'en-US-GuyNeural',
  'en-GB-SoniaNeural',
  'en-US-AndrewMultilingualNeural'
]);

export async function POST(req: Request) {
  const limit = checkRateLimit('speaking-tts', getClientIp(req), 60, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ fallback: true, error: 'Rate limit exceeded' }, { status: 429 });
  }

  let tts: MsEdgeTTS | null = null;
  try {
    const body = await req.json();
    const rawText = String(body?.text || '').trim().slice(0, 700);
    if (!rawText) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const requestedVoice = String(body?.voice || 'en-US-AriaNeural');
    const voice = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : 'en-US-AriaNeural';
    const rateNum = Number(body?.rate) === 0.85 ? 0.85 : 1.0;

    tts = new MsEdgeTTS({ connectionTimeoutMs: 8000, synthesisTimeoutMs: 15000 });
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

    const { audioStream } = tts.toStream(rawText, { rate: rateNum });
    const chunks: Buffer[] = [];

    await new Promise<void>((resolve, reject) => {
      audioStream.on('data', (chunk: Buffer | Uint8Array) => {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      });
      audioStream.on('end', () => resolve());
      audioStream.on('error', (err: Error) => reject(err));
    });

    const audioBuffer = Buffer.concat(chunks);
    if (audioBuffer.length === 0) {
      return NextResponse.json({ fallback: true }, { status: 503 });
    }

    return new NextResponse(new Uint8Array(audioBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'private, max-age=300'
      }
    });
  } catch (err) {
    console.error('Speaking TTS error:', err);
    return NextResponse.json({ fallback: true }, { status: 503 });
  } finally {
    try {
      tts?.close();
    } catch {
      // ignore close errors
    }
  }
}

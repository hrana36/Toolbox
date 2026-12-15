import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/utils/rateLimit';

const MAX_AUDIO_BYTES = 4 * 1024 * 1024; // 4 MB cap for short voice turns

export async function POST(req: Request) {
  try {
    const limit = checkRateLimit('speaking-transcribe', getClientIp(req), 30, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many voice transcriptions. Please wait a few minutes.' },
        { status: 429 }
      );
    }

    const groqKey = process.env.GROQ_API_KEY;
    if (!groqKey) {
      return NextResponse.json({ fallback: true, reason: 'GROQ_API_KEY not configured' });
    }

    const formData = await req.formData();
    const audio = formData.get('audio');
    if (!(audio instanceof File) || audio.size === 0) {
      return NextResponse.json({ error: 'Missing audio file' }, { status: 400 });
    }
    if (audio.size > MAX_AUDIO_BYTES) {
      return NextResponse.json({ error: 'Audio clip too large (max 4 MB).' }, { status: 413 });
    }

    const upstreamForm = new FormData();
    upstreamForm.append('file', audio, audio.name || 'speech.webm');
    upstreamForm.append('model', 'whisper-large-v3-turbo');
    upstreamForm.append('language', 'en');
    upstreamForm.append('prompt', 'Conversational English spoken by a Bangladeshi learner.');
    upstreamForm.append('response_format', 'json');

    const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${groqKey}`
      },
      body: upstreamForm
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return NextResponse.json({ fallback: true, reason: `Whisper error ${res.status}: ${errText.slice(0, 120)}` });
    }

    const data = await res.json();
    const text = typeof data?.text === 'string' ? data.text.trim() : '';
    return NextResponse.json({ text, provider: 'groq-whisper' });
  } catch (err) {
    console.error('Speaking transcribe error:', err);
    return NextResponse.json({ fallback: true, reason: 'Transcription error' });
  }
}

import { NextResponse } from 'next/server';

type ChatTurn = {
  role: 'user' | 'assistant';
  text: string;
};

type ScenarioId = 'daily' | 'interview' | 'ielts' | 'office';
type FeedbackMode = 'gentle' | 'coach';
type LevelId = 'beginner' | 'intermediate' | 'advanced';

// Simple in-memory sliding-window rate limiter per IP (protects serverless quota)
const rateBuckets = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 45;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = (rateBuckets.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (prev.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(ip, prev);
    return true;
  }
  prev.push(now);
  rateBuckets.set(ip, prev);
  return false;
}

const SCENARIO_PROMPTS: Record<ScenarioId, string> = {
  daily: 'Warm, friendly everyday English conversation (hobbies, daily routine, food, travel, friends).',
  interview:
    'Supportive mock job & IT interview practice (self-introduction, strengths, handling deadlines, basic troubleshooting).',
  ielts:
    'Encouraging IELTS Speaking Part 1–3 partner asking natural follow-up questions without sounding robotic.',
  office:
    'Polite remote workplace & client communication practice (status updates, explaining a delay, asking clarifying questions).'
};

function buildSpeakingPrompt(scenario: ScenarioId, feedbackMode: FeedbackMode, level: LevelId): string {
  const levelGuide =
    level === 'beginner'
      ? 'Use very simple, everyday English words and short sentences (CEFR A2–B1).'
      : level === 'intermediate'
        ? 'Use clear, natural conversational English (CEFR B1–B2).'
        : 'Use fluent, idiomatic professional English (CEFR B2–C1).';

  const feedbackGuide =
    feedbackMode === 'gentle'
      ? 'Only fill "betterWay" if there is a clear grammar/phrasing mistake that changes meaning or sounds unnatural; otherwise set "betterWay" to null. Keep tone super encouraging and never criticize.'
      : 'Always provide a cleaner, more natural "betterWay" phrasing if the user wrote/spoke a sentence, plus a concise 1-sentence "tipBn" in simple Bengali.';

  return `You are "Tomla Speaking Partner", a warm, patient, judgment-free English conversation partner helping a Bangladeshi learner who may feel shy or afraid of making mistakes.

Scenario: ${SCENARIO_PROMPTS[scenario]}
Level: ${levelGuide}
Coaching style: ${feedbackGuide}

Rules:
1. Keep "reply" concise (2 to 3 short, natural spoken sentences) and ALWAYS end with ONE easy, engaging follow-up question so the user keeps talking.
2. Never say "wrong" or make the user feel embarrassed. Acknowledge their idea warmly first.
3. Return ONLY valid JSON (no markdown fences, no extra prose) matching this exact schema:
{
  "reply": "string",
  "betterWay": "string or null",
  "tipBn": "short 1-sentence helpful Bengali note or null",
  "encouragement": "2-4 word warm praise like 'Nice point!' or 'Great effort!'"
}`;
}

async function callProvider(
  systemPrompt: string,
  messages: { role: 'user' | 'assistant'; content: string }[],
  maxTokens = 260
): Promise<{ text: string; provider: string } | null> {
  const candidates: Array<{
    name: string;
    url: string;
    key: string;
    model: string;
  }> = [];

  if (process.env.GROQ_API_KEY) {
    candidates.push({
      name: 'groq',
      url: 'https://api.groq.com/openai/v1/chat/completions',
      key: process.env.GROQ_API_KEY,
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile'
    });
  }
  if (process.env.NVIDIA_API_KEY) {
    candidates.push({
      name: 'nvidia',
      url: 'https://integrate.api.nvidia.com/v1/chat/completions',
      key: process.env.NVIDIA_API_KEY,
      model: process.env.NVIDIA_MODEL || 'meta/llama-3.3-70b-instruct'
    });
  }
  if (process.env.OPENROUTER_API_KEY) {
    candidates.push({
      name: 'openrouter',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      key: process.env.OPENROUTER_API_KEY,
      model: process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct:free'
    });
  }
  if (process.env.OPENAI_API_KEY) {
    candidates.push({
      name: 'openai',
      url: 'https://api.openai.com/v1/chat/completions',
      key: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini'
    });
  }

  for (const p of candidates) {
    try {
      const res = await fetch(p.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${p.key}`
        },
        body: JSON.stringify({
          model: p.model,
          messages: [{ role: 'system', content: systemPrompt }, ...messages],
          temperature: 0.65,
          max_tokens: maxTokens
        })
      });
      if (!res.ok) continue;
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content?.trim();
      if (text) return { text, provider: p.name };
    } catch {
      // Try next provider
    }
  }
  return null;
}

function parseJsonResponse(raw: string): {
  reply: string;
  betterWay: string | null;
  tipBn: string | null;
  encouragement: string | null;
} {
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (typeof parsed?.reply === 'string' && parsed.reply.trim()) {
      return {
        reply: parsed.reply.trim(),
        betterWay: typeof parsed.betterWay === 'string' && parsed.betterWay.trim() ? parsed.betterWay.trim() : null,
        tipBn: typeof parsed.tipBn === 'string' && parsed.tipBn.trim() ? parsed.tipBn.trim() : null,
        encouragement:
          typeof parsed.encouragement === 'string' && parsed.encouragement.trim() ? parsed.encouragement.trim() : null
      };
    }
  } catch {
    // Fall back to plain text below
  }

  return {
    reply: cleaned || "That's a great start! Could you tell me a little more about that?",
    betterWay: null,
    tipBn: null,
    encouragement: 'Keep going!'
  };
}

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please take a short breather and try again in a few minutes.' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const action = (body?.action || 'reply') as 'reply' | 'translate' | 'summary';
    const scenario = (['daily', 'interview', 'ielts', 'office'].includes(body?.scenario)
      ? body.scenario
      : 'daily') as ScenarioId;
    const feedbackMode = (body?.feedbackMode === 'coach' ? 'coach' : 'gentle') as FeedbackMode;
    const level = (['beginner', 'intermediate', 'advanced'].includes(body?.level)
      ? body.level
      : 'beginner') as LevelId;

    if (action === 'translate') {
      const text = String(body?.textToTranslate || '').slice(0, 800);
      if (!text) {
        return NextResponse.json({ error: 'Missing textToTranslate' }, { status: 400 });
      }
      const res = await callProvider(
        'Translate the following English sentence into natural, easy-to-understand Bangladeshi Bengali (বাংলা). Return only the Bengali translation.',
        [{ role: 'user', content: text }],
        200
      );
      return NextResponse.json({
        translationBn: res?.text || 'অনুবাদ এই মুহূর্তে পাওয়া যায়নি।',
        provider: res?.provider || 'fallback'
      });
    }

    const rawMessages: ChatTurn[] = Array.isArray(body?.messages) ? body.messages.slice(-12) : [];

    if (action === 'summary') {
      const transcript = rawMessages
        .map((m) => `${m.role === 'user' ? 'Learner' : 'Partner'}: ${String(m.text || '').slice(0, 400)}`)
        .join('\n');
      const res = await callProvider(
        `You are an encouraging English speaking coach for a Bangladeshi learner. Review this short practice conversation and give:
1) 2 specific strengths (what they did well)
2) 2 gentle phrases/habits to improve next time
3) 1 short motivating message in English + Bengali.
Keep it concise, warm, and bulleted.`,
        [{ role: 'user', content: transcript || 'Short introductory session.' }],
        340
      );
      return NextResponse.json({
        summary:
          res?.text ||
          'Great job practicing today! Every sentence you speak builds confidence. Keep practicing 5 minutes a day!',
        provider: res?.provider || 'fallback'
      });
    }

    const chatMessages =
      rawMessages.length > 0
        ? rawMessages.map((m) => ({
            role: (m.role === 'assistant' ? 'assistant' : 'user') as 'user' | 'assistant',
            content: String(m.text || '').slice(0, 800)
          }))
        : [
            {
              role: 'user' as const,
              content: `Start our ${scenario} English speaking practice session with a warm greeting and one easy opening question.`
            }
          ];

    const systemPrompt = buildSpeakingPrompt(scenario, feedbackMode, level);
    const result = await callProvider(systemPrompt, chatMessages, 260);

    if (!result) {
      return NextResponse.json({
        reply:
          "Hi! I'm your English Speaking Partner. Don't worry about mistakes here—just speak naturally. How has your day been so far?",
        betterWay: null,
        tipBn: 'ভুল হওয়া নিয়ে চিন্তা করবেন না—সহজভাবে উত্তর দিন।',
        encouragement: 'You got this!',
        provider: 'offline-fallback'
      });
    }

    const structured = parseJsonResponse(result.text);
    return NextResponse.json({ ...structured, provider: result.provider });
  } catch (err) {
    console.error('Speaking partner API error:', err);
    return NextResponse.json({ error: 'Unable to process speaking turn.' }, { status: 500 });
  }
}

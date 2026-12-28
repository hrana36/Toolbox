import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/utils/rateLimit';

type ChatTurn = {
  role: 'user' | 'assistant';
  text: string;
};

type ScenarioId = 'daily' | 'interview' | 'ielts' | 'office';
type IeltsPartId = 'part1' | 'part2' | 'part3';
type FeedbackMode = 'gentle' | 'coach';
type LevelId = 'beginner' | 'intermediate' | 'advanced';

const SCENARIO_PROMPTS: Record<ScenarioId, string> = {
  daily: 'Warm, friendly everyday English conversation (hobbies, daily routine, food, travel, friends).',
  interview:
    'Supportive mock job & IT interview practice (self-introduction, strengths, handling deadlines, basic troubleshooting).',
  ielts:
    'Encouraging IELTS Speaking examiner (Parts 1, 2 & 3) asking natural, authentic Cambridge-style questions.',
  office:
    'Polite remote workplace & client communication practice (status updates, explaining a delay, asking clarifying questions).'
};

function buildSpeakingPrompt(
  scenario: ScenarioId,
  feedbackMode: FeedbackMode,
  level: LevelId,
  ieltsPart?: IeltsPartId
): string {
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

  const ieltsGuide =
    scenario === 'ielts'
      ? ieltsPart === 'part2'
        ? '\nIELTS Part 2 (Cue Card Long Turn): Acknowledge the candidate\'s long-turn response warmly and ask ONE brief rounding-off follow-up question.'
        : ieltsPart === 'part3'
          ? '\nIELTS Part 3 (Two-Way Discussion): Ask ONE abstract, analytical follow-up question exploring broader ideas, comparisons, or future trends related to what they just said.'
          : '\nIELTS Part 1 (Interview): Ask ONE short, friendly personal question about familiar topics (hometown, work/study, hobbies, books, daily life).'
      : '';

  return `You are "Tomla Speaking Partner", a warm, patient, judgment-free English conversation partner helping a Bangladeshi learner who may feel shy or afraid of making mistakes.

Scenario: ${SCENARIO_PROMPTS[scenario]}${ieltsGuide}
Level: ${levelGuide}
Coaching style: ${feedbackGuide}

Rules:
1. React directly and enthusiastically to the exact topic, word, or detail the learner just shared (never give a generic template reply). Keep "reply" concise (2 to 3 natural spoken sentences) and ALWAYS end with ONE engaging, topic-specific follow-up question.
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
  maxTokens = 800,
  jsonMode = false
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
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b'
    });
    candidates.push({
      name: 'groq-fast',
      url: 'https://api.groq.com/openai/v1/chat/completions',
      key: process.env.GROQ_API_KEY,
      model: 'openai/gpt-oss-20b'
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
  if (process.env.DEEPSEEK_API_KEY) {
    candidates.push({
      name: 'deepseek',
      url: 'https://api.deepseek.com/v1/chat/completions',
      key: process.env.DEEPSEEK_API_KEY,
      model: process.env.DEEPSEEK_MODEL || 'deepseek-chat'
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
  if (process.env.KIMI_API_KEY) {
    candidates.push({
      name: 'kimi',
      url: 'https://api.moonshot.cn/v1/chat/completions',
      key: process.env.KIMI_API_KEY,
      model: process.env.KIMI_MODEL || 'moonshot-v1-8k'
    });
  }
  if (process.env.ZAI_API_KEY) {
    candidates.push({
      name: 'zai',
      url: 'https://api.z.ai/api/paas/v4/chat/completions',
      key: process.env.ZAI_API_KEY,
      model: process.env.ZAI_MODEL || 'glm-4.5-flash'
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
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch(p.url, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${p.key}`
        },
        body: JSON.stringify({
          model: p.model,
          messages: [{ role: 'system', content: systemPrompt }, ...messages],
          temperature: 0.65,
          max_tokens: maxTokens,
          ...(jsonMode && (p.name.startsWith('groq') || p.name === 'openai')
            ? { response_format: { type: 'json_object' } }
            : {}),
          ...(p.model.includes('gpt-oss') ? { reasoning_effort: 'low' } : {})
        })
      });
      if (!res.ok) {
        console.warn(`[speaking-partner] ${p.name} returned HTTP ${res.status}`);
        continue;
      }
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content?.trim();
      if (text) return { text, provider: p.name };
    } catch (err) {
      console.warn(`[speaking-partner] ${p.name} error:`, err instanceof Error ? err.message : 'unknown');
    } finally {
      clearTimeout(timer);
    }
  }

  if (process.env.GEMINI_API_KEY) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`,
        {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: messages.map((m) => ({
              role: m.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: m.content }]
            })),
            generationConfig: { temperature: 0.65, maxOutputTokens: maxTokens }
          })
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return { text, provider: 'gemini' };
      } else {
        console.warn(`[speaking-partner] gemini returned HTTP ${res.status}`);
      }
    } catch (err) {
      console.warn('[speaking-partner] gemini error:', err instanceof Error ? err.message : 'unknown');
    } finally {
      clearTimeout(timer);
    }
  }

  return null;
}

function buildSmartFallback(lastUserText: string, scenario: ScenarioId, turnCount: number) {
  const lower = lastUserText.toLowerCase();
  if (/\b(test|testing|mic|mike|hello|hi|hey)\b/.test(lower) && lower.split(/\s+/).length <= 5) {
    return {
      reply:
        "Loud and clear! Your microphone is working great. Now let's start—what is one thing you enjoyed doing today or this week?",
      betterWay: null,
      tipBn: 'মাইক ঠিকমতো কাজ করছে! এখন সহজভাবে আপনার দিনের কথা বলুন।',
      encouragement: 'Mic Ready!'
    };
  }
  if (/\b(good|fine|great|okay|ok|nice|well)\b/.test(lower) && lower.split(/\s+/).length <= 6) {
    return {
      reply:
        "I'm glad to hear that! Try expanding your answer into a full sentence—for example, tell me WHY it's going well or what you're working on right now.",
      betterWay: 'Things are going really well today because I am practicing my spoken English.',
      tipBn: 'এক শব্দে উত্তর না দিয়ে "because..." যোগ করে একটু বড় বাক্যে বলার চেষ্টা করুন।',
      encouragement: 'Nice start!'
    };
  }

  const scenarioReplies: Record<ScenarioId, string[]> = {
    daily: [
      'That sounds interesting! What part of it did you enjoy the most, and would you do it again?',
      'Thanks for sharing that! How does that usually fit into your daily routine?'
    ],
    interview: [
      'Good point! Can you give one short real example of how you handled a problem or helped someone?',
      'Nice! What specific technical or communication skill are you focusing on improving this month?'
    ],
    ielts: [
      'That is a clear start. For a higher IELTS Band, try adding one specific example—why do you feel that way?',
      'Good effort! How do you think this topic has changed compared to 10 years ago?'
    ],
    office: [
      'Got it, that makes sense. What is your next step, and do you need anything from the team?',
      'Clear update! When do you expect to wrap that up?'
    ]
  };
  const pool = scenarioReplies[scenario] || scenarioReplies.daily;
  return {
    reply: pool[turnCount % pool.length],
    betterWay: null,
    tipBn: 'এআই সার্ভার ব্যস্ত থাকায় অফলাইন প্র্যাকটিস মোড চলছে—নির্ভয়ে উত্তর দিয়ে যান!',
    encouragement: 'Keep going!'
  };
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
    // Extract fields if JSON was slightly truncated
    const replyMatch = cleaned.match(/"reply"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    if (replyMatch?.[1]) {
      const unescape = (s: string) => s.replace(/\\"/g, '"').replace(/\\n/g, ' ').trim();
      const betterMatch = cleaned.match(/"betterWay"\s*:\s*"((?:[^"\\]|\\.)*)"/);
      const tipMatch = cleaned.match(/"tipBn"\s*:\s*"((?:[^"\\]|\\.)*)"/);
      const encMatch = cleaned.match(/"encouragement"\s*:\s*"((?:[^"\\]|\\.)*)"/);
      return {
        reply: unescape(replyMatch[1]),
        betterWay: betterMatch?.[1] ? unescape(betterMatch[1]) : null,
        tipBn: tipMatch?.[1] ? unescape(tipMatch[1]) : null,
        encouragement: encMatch?.[1] ? unescape(encMatch[1]) : 'Keep going!'
      };
    }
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
    const limit = checkRateLimit('speaking-partner', getClientIp(req), 45, 10 * 60 * 1000);
    if (!limit.allowed) {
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
    const ieltsPart = (['part1', 'part2', 'part3'].includes(body?.ieltsPart)
      ? body.ieltsPart
      : 'part1') as IeltsPartId;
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
        `You are an encouraging IELTS-certified English speaking examiner & coach for a Bangladeshi learner.
Evaluate the learner's turns in this transcript and return ONLY valid JSON (no markdown fences) matching this exact schema:
{
  "overallBand": 6.0,
  "criteria": {
    "fluency": { "score": 6.0, "note": "short 1-sentence note" },
    "lexical": { "score": 6.0, "note": "short 1-sentence note" },
    "grammar": { "score": 5.5, "note": "short 1-sentence note" },
    "pronunciation": { "score": 6.0, "note": "short 1-sentence note based on clarity/rhythm" }
  },
  "strengths": ["specific strength 1", "specific strength 2"],
  "improvements": ["actionable fix 1", "actionable fix 2"],
  "lineUpgrades": [
    {
      "original": "exact or close sentence from Learner",
      "status": "needs_correction" | "could_be_stronger" | "working_well",
      "criterion": "FC" | "LR" | "GRA",
      "improved": "Band 7.5-8.5 natural rewrite",
      "why": "brief 1-sentence explanation"
    }
  ],
  "summaryBn": "Warm 2-sentence summary & encouragement in simple Bangladeshi Bengali"
}
Keep lineUpgrades to at most 3 items. Be realistic, warm, and constructive.`,
        [{ role: 'user', content: transcript || 'Short introductory session.' }],
        1200,
        true
      );

      let bandReport: Record<string, unknown> | null = null;
      if (res?.text) {
        const cleaned = res.text
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/\s*```$/i, '')
          .trim();
        try {
          const parsed = JSON.parse(cleaned);
          if (typeof parsed?.overallBand === 'number' && parsed?.criteria) {
            bandReport = parsed;
          }
        } catch {
          // Fall back to text summary
        }
      }

      return NextResponse.json({
        bandReport,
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

    const systemPrompt = buildSpeakingPrompt(scenario, feedbackMode, level, ieltsPart);
    const result = await callProvider(systemPrompt, chatMessages, 1600, true);

    if (!result) {
      const lastUser = [...chatMessages].reverse().find((m) => m.role === 'user')?.content || '';
      const userTurnCount = chatMessages.filter((m) => m.role === 'user').length;
      return NextResponse.json({
        ...buildSmartFallback(lastUser, scenario, userTurnCount),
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

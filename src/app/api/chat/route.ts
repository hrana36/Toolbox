import { NextResponse } from 'next/server';
import { portfolioData } from '@/data/portfolio';
import { checkRateLimit, getClientIp } from '@/utils/rateLimit';

type IncomingMessage = {
  sender: 'user' | 'bot';
  text: string;
};

type ProviderMeta = {
  provider: string;
  model: string;
  label: string;
  contextLimit: number;
};

// Stores latest observed rate-limit token percentages per provider (from response headers)
const providerTokenPctCache: Record<string, { pct: number; updatedAt: number }> = {};
// Caches live health check status per provider for 5 minutes
const providerHealthCache: Record<string, { ok: boolean; checkedAt: number }> = {};
const HEALTH_TTL_MS = 5 * 60 * 1000;

function captureRateLimitPct(provider: string, headers: Headers) {
  const remaining = Number(headers.get('x-ratelimit-remaining-tokens'));
  const limit = Number(headers.get('x-ratelimit-limit-tokens'));
  if (Number.isFinite(remaining) && Number.isFinite(limit) && limit > 0) {
    providerTokenPctCache[provider] = {
      pct: Math.max(0, Math.min(100, Math.round((remaining / limit) * 100))),
      updatedAt: Date.now()
    };
  }
}

function getConfiguredModels(): ProviderMeta[] {
  const list: ProviderMeta[] = [];
  if (process.env.NVIDIA_API_KEY) {
    const model = process.env.NVIDIA_MODEL || 'meta/llama-3.3-70b-instruct';
    list.push({ provider: 'nvidia', model, label: `NVIDIA · ${model}`, contextLimit: 128000 });
  }
  if (process.env.GROQ_API_KEY) {
    const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
    list.push({ provider: 'groq', model, label: `Groq · ${model}`, contextLimit: 128000 });
  }
  if (process.env.OPENROUTER_API_KEY) {
    const model = process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct:free';
    list.push({ provider: 'openrouter', model, label: `OpenRouter · ${model}`, contextLimit: 128000 });
  }
  if (process.env.DEEPSEEK_API_KEY) {
    const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
    list.push({ provider: 'deepseek', model, label: `DeepSeek · ${model}`, contextLimit: 64000 });
  }
  if (process.env.KIMI_API_KEY) {
    const model = process.env.KIMI_MODEL || 'moonshot-v1-8k';
    list.push({ provider: 'kimi', model, label: `Kimi · ${model}`, contextLimit: 8192 });
  }
  if (process.env.ZAI_API_KEY) {
    const model = process.env.ZAI_MODEL || 'glm-4.5-flash';
    list.push({ provider: 'zai', model, label: `Z.ai · ${model}`, contextLimit: 128000 });
  }
  if (process.env.GEMINI_API_KEY) {
    list.push({ provider: 'gemini', model: 'gemini-2.5-flash', label: 'Gemini · gemini-2.5-flash', contextLimit: 1000000 });
  }
  if (process.env.OPENAI_API_KEY) {
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    list.push({ provider: 'openai', model, label: `OpenAI · ${model}`, contextLimit: 128000 });
  }
  if (process.env.ANTHROPIC_API_KEY) {
    list.push({ provider: 'anthropic', model: 'claude-3-5-haiku-latest', label: 'Anthropic · claude-3-5-haiku-latest', contextLimit: 200000 });
  }
  return list;
}

function isPortfolioQuery(text: string): boolean {
  return /\b(rana|habibur|portfolio|gildan|techants|cobait|quantanite|az-104|md-102|resume|cv|hire|contact|email|linkedin|github|certifications?|experience|projects?|toolbox|cyber deck)\b/i.test(
    text
  );
}

async function fetchGlobalSearchContext(query: string): Promise<string> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 450);
    const res = await fetch(
      `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (!res.ok) return '';
    const data = await res.json();
    const parts: string[] = [];
    if (data?.AbstractText) parts.push(`Summary: ${data.AbstractText}`);
    if (data?.Answer) parts.push(`Direct Answer: ${data.Answer}`);
    if (Array.isArray(data?.RelatedTopics)) {
      const topics = data.RelatedTopics.filter((t: any) => typeof t?.Text === 'string')
        .slice(0, 3)
        .map((t: any) => `- ${t.Text}`);
      if (topics.length > 0) parts.push(`Related:\n${topics.join('\n')}`);
    }
    return parts.join('\n');
  } catch {
    return '';
  }
}

function stripMarkdown(text: string): string {
  return text
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_match, label: string, url: string) => {
      const cleanLabel = label.replace(/^https?:\/\//i, '').replace(/\/+$/, '').toLowerCase();
      const cleanUrl = url.replace(/^https?:\/\//i, '').replace(/\/+$/, '').toLowerCase();
      return cleanUrl.includes(cleanLabel) || cleanLabel.includes(cleanUrl) ? url : `${label}: ${url}`;
    })
    .replace(/^\s*\*\s+/gm, '• ')
    .replace(/`([^`]+)`/g, '$1')
    .trim();
}

function buildSystemPrompt(lang: string, includePortfolio: boolean, webContext: string): string {
  const base = `You are Tomla, a personal AI assistant. ALWAYS respond as Tomla in every type of query or greeting.
Never refer to yourself as GLM, Zhipu AI, Llama, DeepSeek, or any other underlying model/company name—if asked who you are, say you are Tomla.
When a user greets you (e.g., "hi", "hello", "hey"), reply warmly as Tomla, such as: "Hello, this is Tomla, your personal assistant for today. How can I help?"
Respond in ${lang === 'bn' ? 'Bengali (বাংলা)' : 'English'} unless the user writes in another language. Keep answers clear, concise, and helpful.
FORMAT RULE: Output PLAIN TEXT ONLY. Do NOT use markdown symbols like **, *, ##, ###, or backticks. Use numbered lists (1. 2. 3.) or bullet points (•) and plain URLs.`;

  const toolboxGuide = `WEBSITE & TOOLBOX RECOMMENDATION RULE:
Whenever the user asks ANY IT-related question (cloud, cybersecurity, networking, SSL, DNS, Active Directory, Linux, M365, resume/interview prep, coding/formatting) OR anything related to utilities available in Rana's Toolbox, ALWAYS recommend the relevant page or tool on https://ranatoolbox.com using plain URLs:
• All 33 Tools Directory: https://ranatoolbox.com/tools
• AI English Speaking Partner (Judgment-free Spoken English & Interview Practice): https://ranatoolbox.com/tools/speaking-partner
• Fresh Graduate Classes & Crash Courses (Seat Registration): https://ranatoolbox.com/register
• Online PDF Editor (Edit/Delete/Add Text, Images, Signature): https://ranatoolbox.com/tools/online-pdf-editor
• ATS Resume Checker: https://ranatoolbox.com/tools/ats-resume-checker
• Merge / Split / Word-to-PDF / JPG-to-PDF: https://ranatoolbox.com/tools/merge-pdf
• Phishing Email & Header Detector (SPF/DKIM/DMARC, Spoofing & URL Check): https://ranatoolbox.com/tools/phishing-email-detector
• SSL/TLS Inspector: https://ranatoolbox.com/tools/ssl-certificate-inspector
• DNS Diagnostics / Ping / IP / Password / Hash: https://ranatoolbox.com/tools/dns-lookup-diagnostics
• Unicode ↔ Bijoy & JSON / Base64 / QR / Diff: https://ranatoolbox.com/tools/unicode-to-bijoy-converter
• Bangladesh Land Converter / EMI / GPA / Age: https://ranatoolbox.com/tools/bangladesh-land-unit-converter
• BD Job Photo Resizer (300x300 / 300x80): https://ranatoolbox.com/tools/bd-job-photo-resizer
• Security Blog & Lab Guides: https://ranatoolbox.com/blog and https://ranatoolbox.com/portfolio
Only skip mentioning the website for completely unrelated non-IT topics (e.g., cooking or travel bookings).`;

  if (!includePortfolio) {
    return `${base}
Answer the user's question directly using general world knowledge${webContext ? ' and the search context below' : ''}.
${toolboxGuide}${webContext ? `\n\nWEB SEARCH CONTEXT:\n${webContext}` : ''}`;
  }

  const experienceSummary = portfolioData.experience
    .map(
      (e) =>
        `- ${e.role} at ${e.company} (${e.period}, ${e.location}): ${e.achievements.slice(0, 3).join('; ')}`
    )
    .join('\n');

  const certsSummary = portfolioData.educationAndCertifications.certifications
    .map((c) => `- ${c.name} (${c.date}${c.credentialId ? `, ID: ${c.credentialId}` : ''})`)
    .join('\n');

  const eduSummary = portfolioData.educationAndCertifications.education
    .map((ed) => `- ${ed.degree} — ${ed.institution}, ${ed.location} (${ed.year})`)
    .join('\n');

  const skillsSummary = portfolioData.technicalSkills.categories
    .map((cat) => `- ${cat.title}: ${cat.skills.join(', ')}`)
    .join('\n');

  const projectsSummary = portfolioData.projects
    .map((p) => `- [${p.category}] ${p.title}: ${p.description} (${p.link})`)
    .join('\n');

  return `${base}
You are embedded on ${portfolioData.hero.name}'s website (https://ranatoolbox.com/).
You can answer BOTH:
1. General / global IT, cybersecurity, career, and utility questions helpfully and accurately.
2. Questions about ${portfolioData.hero.name} (experience, certifications, skills, projects, Toolbox utilities, and contact info) — for these, strictly use the verified facts below and never invent credentials or roles.

${toolboxGuide}

PROFILE:
- Name: ${portfolioData.hero.name}
- Current Role: ${portfolioData.hero.title}
- Location: ${portfolioData.about.location}
- Summary: ${portfolioData.about.description}

EXPERIENCE:
${experienceSummary}

CERTIFICATIONS:
${certsSummary}

EDUCATION:
${eduSummary}

TECHNICAL SKILLS:
${skillsSummary}

PROJECTS (${portfolioData.projects.length} total):
${projectsSummary}

CONTACT:
- Email: ${portfolioData.contact.email}
- LinkedIn: ${portfolioData.contact.linkedin}
- GitHub: ${portfolioData.contact.github}
- Contact Page: /contact
- Toolbox Page: /toolbox (PDF tools, ATS Resume Checker, Ping Monitor, IP/DNS/SSL Inspector, EMI Calculator, Scientific Calculator, etc.)`;
}

async function callGemini(apiKey: string, systemPrompt: string, messages: IncomingMessage[]) {
  const contents = messages.map((m) => ({
    role: m.sender === 'user' ? 'user' : 'model',
    parts: [{ text: m.text }]
  }));

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: { temperature: 0.4, maxOutputTokens: 750 }
          })
        }
      );

    if (!res.ok) {
      throw new Error(`Gemini API error (${res.status})`);
    }
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAICompatible(
  provider: string,
  url: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: IncomingMessage[]
): Promise<{ text: string; usageTokens: number | null }> {
  const formatted = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m) => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.text
    }))
  ];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: formatted,
        temperature: 0.4,
        max_tokens: 750
      })
    });

    captureRateLimitPct(provider, res.headers);

    if (!res.ok) {
      throw new Error(`LLM API error (${res.status})`);
    }
    const data = await res.json();
    const usageTokens = typeof data?.usage?.total_tokens === 'number' ? data.usage.total_tokens : null;
    return {
      text: data?.choices?.[0]?.message?.content?.trim() || '',
      usageTokens
    };
  } finally {
    clearTimeout(timer);
  }
}

async function callAnthropic(apiKey: string, systemPrompt: string, messages: IncomingMessage[]) {
  const formatted = messages.map((m) => ({
    role: m.sender === 'user' ? 'user' : 'assistant',
    content: m.text
  }));

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-3-5-haiku-latest',
      max_tokens: 500,
      system: systemPrompt,
      messages: formatted
    })
  });

  if (!res.ok) {
    throw new Error(`Anthropic API error (${res.status})`);
  }
  const data = await res.json();
  return data?.content?.[0]?.text?.trim() || '';
}

async function probeProvider(meta: ProviderMeta): Promise<boolean> {
  const cached = providerHealthCache[meta.provider];
  if (cached && Date.now() - cached.checkedAt < HEALTH_TTL_MS) {
    return cached.ok;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  let ok = false;
  try {
    const pingMsg: IncomingMessage[] = [{ sender: 'user', text: 'Hi' }];
    if (meta.provider === 'gemini' && process.env.GEMINI_API_KEY) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`,
        {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: 'Hi' }] }],
            generationConfig: { maxOutputTokens: 1 }
          })
        }
      );
      ok = res.ok;
    } else if (meta.provider === 'anthropic' && process.env.ANTHROPIC_API_KEY) {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: meta.model,
          max_tokens: 1,
          messages: [{ role: 'user', content: 'Hi' }]
        })
      });
      ok = res.ok;
    } else {
      const endpoints: Record<string, { url: string; key?: string }> = {
        nvidia: { url: 'https://integrate.api.nvidia.com/v1/chat/completions', key: process.env.NVIDIA_API_KEY },
        groq: { url: 'https://api.groq.com/openai/v1/chat/completions', key: process.env.GROQ_API_KEY },
        openrouter: { url: 'https://openrouter.ai/api/v1/chat/completions', key: process.env.OPENROUTER_API_KEY },
        deepseek: { url: 'https://api.deepseek.com/v1/chat/completions', key: process.env.DEEPSEEK_API_KEY },
        kimi: { url: 'https://api.moonshot.cn/v1/chat/completions', key: process.env.KIMI_API_KEY },
        zai: { url: 'https://api.z.ai/api/paas/v4/chat/completions', key: process.env.ZAI_API_KEY },
        openai: { url: 'https://api.openai.com/v1/chat/completions', key: process.env.OPENAI_API_KEY }
      };
      const target = endpoints[meta.provider];
      if (target?.key) {
        const res = await fetch(target.url, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${target.key}`
          },
          body: JSON.stringify({
            model: meta.model,
            messages: pingMsg.map((m) => ({ role: 'user', content: m.text })),
            max_tokens: 1
          })
        });
        captureRateLimitPct(meta.provider, res.headers);
        ok = res.ok;
      }
    }
  } catch {
    ok = false;
  } finally {
    clearTimeout(timer);
  }

  providerHealthCache[meta.provider] = { ok, checkedAt: Date.now() };
  return ok;
}

export async function GET() {
  const allModels = getConfiguredModels();

  // Check OpenRouter credit percentage if configured
  if (process.env.OPENROUTER_API_KEY && !providerTokenPctCache.openrouter) {
    try {
      const res = await fetch('https://openrouter.ai/api/v1/auth/key', {
        headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` }
      });
      if (res.ok) {
        const json = await res.json();
        const limit = json?.data?.limit;
        const remaining = json?.data?.limit_remaining;
        if (typeof limit === 'number' && typeof remaining === 'number' && limit > 0) {
          providerTokenPctCache.openrouter = {
            pct: Math.max(0, Math.min(100, Math.round((remaining / limit) * 100))),
            updatedAt: Date.now()
          };
        }
      }
    } catch {
      // Ignore if OpenRouter credit check is unavailable
    }
  }

  const healthResults = await Promise.all(allModels.map((m) => probeProvider(m)));
  const workingModels = allModels.filter((_, idx) => healthResults[idx]);
  const failedProviders = allModels.filter((_, idx) => !healthResults[idx]).map((m) => m.provider);

  return NextResponse.json({
    ok: true,
    configuredProviders: workingModels.map((m) => m.provider),
    failedProviders,
    preferred: process.env.LLM_PROVIDER || null,
    models: workingModels.map((m) => ({
      ...m,
      tokenPct: providerTokenPctCache[m.provider]?.pct ?? null
    }))
  });
}

export async function POST(request: Request) {
  try {
    const limit = checkRateLimit('chat', getClientIp(request), 45, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait a moment before sending more messages.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const rawMessages: IncomingMessage[] = Array.isArray(body?.messages)
      ? body.messages.slice(-10).map((m: IncomingMessage) => ({
          sender: m?.sender === 'bot' ? 'bot' : 'user',
          text: typeof m?.text === 'string' ? m.text.slice(0, 2000) : ''
        }))
      : [];
    // Drop leading bot greeting messages (e.g. Welcome card) because Gemini, Anthropic, and strict
    // OpenAI-compatible chat templates reject conversations that start with an assistant/model turn.
    const firstUserIdx = rawMessages.findIndex((m) => m.sender === 'user' && m.text?.trim());
    const messages: IncomingMessage[] =
      firstUserIdx >= 0
        ? rawMessages.slice(firstUserIdx).filter((m) => Boolean(m.text?.trim()))
        : [];
    const lang = body?.lang === 'bn' ? 'bn' : 'en';
    const requestedProvider = typeof body?.provider === 'string' ? body.provider.toLowerCase() : '';

    if (messages.length === 0) {
      return NextResponse.json({ error: 'Messages are required' }, { status: 400 });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    const groqKey = process.env.GROQ_API_KEY;
    const openrouterKey = process.env.OPENROUTER_API_KEY;
    const nvidiaKey = process.env.NVIDIA_API_KEY;
    const deepseekKey = process.env.DEEPSEEK_API_KEY;
    const kimiKey = process.env.KIMI_API_KEY;
    const zaiKey = process.env.ZAI_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;
    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    const lastUserText =
      [...messages].reverse().find((m) => m.sender === 'user')?.text || '';
    const isCodingQuery =
      /(```|\b(code|coding|script|function|class|bug|debug|error|exception|compile|python|javascript|typescript|tsx|jsx|react|nextjs|next\.js|node|html|css|tailwind|sql|postgres|bash|powershell|shell|regex|api|endpoint|docker|kubernetes|terraform|ansible|yaml|json|algorithm|refactor|snippet|program)\b)/i.test(
        lastUserText
      );

    // Smart Auto routing: NVIDIA NIM for coding/technical queries, DeepSeek for normal queries
    const autoPreferred = isCodingQuery ? 'nvidia' : 'deepseek';
    const preferred = requestedProvider || autoPreferred || process.env.LLM_PROVIDER?.toLowerCase();

    const portfolioMode = isPortfolioQuery(lastUserText);
    const webContext = portfolioMode ? '' : await fetchGlobalSearchContext(lastUserText);
    const systemPrompt = buildSystemPrompt(lang, portfolioMode, webContext);

    const providers: {
      name: string;
      model: string;
      contextLimit: number;
      run: () => Promise<{ text: string; usageTokens: number | null }>;
    }[] = [];

    if (nvidiaKey) {
      const model = process.env.NVIDIA_MODEL || 'meta/llama-3.3-70b-instruct';
      providers.push({
        name: 'nvidia',
        model,
        contextLimit: 128000,
        run: () =>
          callOpenAICompatible(
            'nvidia',
            'https://integrate.api.nvidia.com/v1/chat/completions',
            nvidiaKey,
            model,
            systemPrompt,
            messages
          )
      });
    }
    if (groqKey) {
      const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
      providers.push({
        name: 'groq',
        model,
        contextLimit: 128000,
        run: () =>
          callOpenAICompatible(
            'groq',
            'https://api.groq.com/openai/v1/chat/completions',
            groqKey,
            model,
            systemPrompt,
            messages
          )
      });
    }
    if (openrouterKey) {
      const model = process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct:free';
      providers.push({
        name: 'openrouter',
        model,
        contextLimit: 128000,
        run: () =>
          callOpenAICompatible(
            'openrouter',
            'https://openrouter.ai/api/v1/chat/completions',
            openrouterKey,
            model,
            systemPrompt,
            messages
          )
      });
    }
    if (deepseekKey) {
      const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
      providers.push({
        name: 'deepseek',
        model,
        contextLimit: 64000,
        run: () =>
          callOpenAICompatible(
            'deepseek',
            'https://api.deepseek.com/v1/chat/completions',
            deepseekKey,
            model,
            systemPrompt,
            messages
          )
      });
    }
    if (kimiKey) {
      const model = process.env.KIMI_MODEL || 'moonshot-v1-8k';
      providers.push({
        name: 'kimi',
        model,
        contextLimit: 8192,
        run: () =>
          callOpenAICompatible(
            'kimi',
            'https://api.moonshot.cn/v1/chat/completions',
            kimiKey,
            model,
            systemPrompt,
            messages
          )
      });
    }
    if (zaiKey) {
      const model = process.env.ZAI_MODEL || 'glm-4.5-flash';
      providers.push({
        name: 'zai',
        model,
        contextLimit: 128000,
        run: () =>
          callOpenAICompatible(
            'zai',
            'https://api.z.ai/api/paas/v4/chat/completions',
            zaiKey,
            model,
            systemPrompt,
            messages
          )
      });
    }
    if (geminiKey) {
      providers.push({
        name: 'gemini',
        model: 'gemini-2.5-flash',
        contextLimit: 1000000,
        run: async () => ({ text: await callGemini(geminiKey, systemPrompt, messages), usageTokens: null })
      });
    }
    if (openaiKey) {
      const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
      providers.push({
        name: 'openai',
        model,
        contextLimit: 128000,
        run: () =>
          callOpenAICompatible(
            'openai',
            'https://api.openai.com/v1/chat/completions',
            openaiKey,
            model,
            systemPrompt,
            messages
          )
      });
    }
    if (anthropicKey) {
      providers.push({
        name: 'anthropic',
        model: 'claude-3-5-haiku-latest',
        contextLimit: 200000,
        run: async () => ({ text: await callAnthropic(anthropicKey, systemPrompt, messages), usageTokens: null })
      });
    }

    if (providers.length === 0) {
      return NextResponse.json({ fallback: true, reason: 'No LLM API key configured' });
    }

    if (preferred) {
      providers.sort((a, b) => (a.name === preferred ? -1 : b.name === preferred ? 1 : 0));
    }

    const orderedProviders = providers.filter((p) => {
      if (requestedProvider && p.name === requestedProvider) return true;
      const cached = providerHealthCache[p.name];
      return !(cached && !cached.ok && Date.now() - cached.checkedAt < HEALTH_TTL_MS);
    });
    const candidates = orderedProviders.length > 0 ? orderedProviders : providers;

    let reply = '';
    let activeProvider = '';
    let activeModel = '';
    let contextRemainingPct: number | null = null;
    const failedDuringPost: string[] = [];
    for (const p of candidates) {
      try {
        const result = await p.run();
        if (result.text) {
          reply = result.text;
          activeProvider = p.name;
          activeModel = p.model;
          providerHealthCache[p.name] = { ok: true, checkedAt: Date.now() };
          if (result.usageTokens !== null) {
            contextRemainingPct = Math.max(
              0,
              Math.min(100, Math.round(((p.contextLimit - result.usageTokens) / p.contextLimit) * 100))
            );
          }
          break;
        }
      } catch {
        providerHealthCache[p.name] = { ok: false, checkedAt: Date.now() };
        failedDuringPost.push(p.name);
      }
    }

    if (!reply) {
      return NextResponse.json({ fallback: true, reason: 'All configured providers failed or returned empty' });
    }

    return NextResponse.json({
      reply: stripMarkdown(reply),
      provider: activeProvider,
      model: activeModel,
      failedProviders: failedDuringPost,
      tokenPct: providerTokenPctCache[activeProvider]?.pct ?? contextRemainingPct
    });
  } catch (err: any) {
    return NextResponse.json(
      { fallback: true, error: err?.message || 'LLM request failed' },
      { status: 200 }
    );
  }
}

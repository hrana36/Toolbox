import { NextResponse } from 'next/server';
import { portfolioData } from '@/data/portfolio';

type IncomingMessage = {
  sender: 'user' | 'bot';
  text: string;
};

function buildSystemPrompt(lang: string): string {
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

  return `You are Rana's AI Ops & Portfolio Assistant embedded on ${portfolioData.hero.name}'s portfolio website (https://toolbox-ten-omega.vercel.app/).
Answer visitor, recruiter, and client questions concisely, accurately, and professionally.
Respond in ${lang === 'bn' ? 'Bengali (বাংলা)' : 'English'} unless the user writes in another language.
Only state facts present below; if you don't know something, direct the visitor to ${portfolioData.contact.email} or the /contact page.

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

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.4, maxOutputTokens: 500 }
      })
    }
  );

  if (!res.ok) {
    throw new Error(`Gemini API error (${res.status})`);
  }
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
}

async function callOpenAICompatible(
  url: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: IncomingMessage[]
) {
  const formatted = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m) => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.text
    }))
  ];

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: formatted,
      temperature: 0.4,
      max_tokens: 500
    })
  });

  if (!res.ok) {
    throw new Error(`LLM API error (${res.status})`);
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content?.trim() || '';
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

export async function GET() {
  const configuredProviders = [
    process.env.GROQ_API_KEY ? 'groq' : null,
    process.env.OPENROUTER_API_KEY ? 'openrouter' : null,
    process.env.NVIDIA_API_KEY ? 'nvidia' : null,
    process.env.DEEPSEEK_API_KEY ? 'deepseek' : null,
    process.env.KIMI_API_KEY ? 'kimi' : null,
    process.env.ZAI_API_KEY ? 'zai' : null,
    process.env.GEMINI_API_KEY ? 'gemini' : null,
    process.env.OPENAI_API_KEY ? 'openai' : null,
    process.env.ANTHROPIC_API_KEY ? 'anthropic' : null
  ].filter(Boolean);

  return NextResponse.json({
    ok: true,
    configuredProviders,
    preferred: process.env.LLM_PROVIDER || null
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const messages: IncomingMessage[] = Array.isArray(body?.messages) ? body.messages.slice(-10) : [];
    const lang = body?.lang === 'bn' ? 'bn' : 'en';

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
    const preferred = process.env.LLM_PROVIDER?.toLowerCase();

    const systemPrompt = buildSystemPrompt(lang);

    const providers: { name: string; run: () => Promise<string> }[] = [];
    if (groqKey) {
      providers.push({
        name: 'groq',
        run: () =>
          callOpenAICompatible(
            'https://api.groq.com/openai/v1/chat/completions',
            groqKey,
            process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
            systemPrompt,
            messages
          )
      });
    }
    if (openrouterKey) {
      providers.push({
        name: 'openrouter',
        run: () =>
          callOpenAICompatible(
            'https://openrouter.ai/api/v1/chat/completions',
            openrouterKey,
            process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct:free',
            systemPrompt,
            messages
          )
      });
    }
    if (nvidiaKey) {
      providers.push({
        name: 'nvidia',
        run: () =>
          callOpenAICompatible(
            'https://integrate.api.nvidia.com/v1/chat/completions',
            nvidiaKey,
            process.env.NVIDIA_MODEL || 'meta/llama-3.3-70b-instruct',
            systemPrompt,
            messages
          )
      });
    }
    if (deepseekKey) {
      providers.push({
        name: 'deepseek',
        run: () =>
          callOpenAICompatible(
            'https://api.deepseek.com/v1/chat/completions',
            deepseekKey,
            process.env.DEEPSEEK_MODEL || 'deepseek-chat',
            systemPrompt,
            messages
          )
      });
    }
    if (kimiKey) {
      providers.push({
        name: 'kimi',
        run: () =>
          callOpenAICompatible(
            'https://api.moonshot.cn/v1/chat/completions',
            kimiKey,
            process.env.KIMI_MODEL || 'moonshot-v1-8k',
            systemPrompt,
            messages
          )
      });
    }
    if (zaiKey) {
      providers.push({
        name: 'zai',
        run: () =>
          callOpenAICompatible(
            'https://api.z.ai/api/paas/v4/chat/completions',
            zaiKey,
            process.env.ZAI_MODEL || 'glm-4.5-flash',
            systemPrompt,
            messages
          )
      });
    }
    if (geminiKey) {
      providers.push({
        name: 'gemini',
        run: () => callGemini(geminiKey, systemPrompt, messages)
      });
    }
    if (openaiKey) {
      providers.push({
        name: 'openai',
        run: () =>
          callOpenAICompatible(
            'https://api.openai.com/v1/chat/completions',
            openaiKey,
            process.env.OPENAI_MODEL || 'gpt-4o-mini',
            systemPrompt,
            messages
          )
      });
    }
    if (anthropicKey) {
      providers.push({
        name: 'anthropic',
        run: () => callAnthropic(anthropicKey, systemPrompt, messages)
      });
    }

    if (providers.length === 0) {
      return NextResponse.json({ fallback: true, reason: 'No LLM API key configured' });
    }

    if (preferred) {
      providers.sort((a, b) => (a.name === preferred ? -1 : b.name === preferred ? 1 : 0));
    }

    let reply = '';
    let activeProvider = '';
    for (const p of providers) {
      try {
        const result = await p.run();
        if (result) {
          reply = result;
          activeProvider = p.name;
          break;
        }
      } catch {
        // Try next configured provider if one fails or hits rate limit
      }
    }

    if (!reply) {
      return NextResponse.json({ fallback: true, reason: 'All configured providers failed or returned empty' });
    }

    return NextResponse.json({ reply, provider: activeProvider });
  } catch (err: any) {
    return NextResponse.json(
      { fallback: true, error: err?.message || 'LLM request failed' },
      { status: 200 }
    );
  }
}

'use client';

import { useState, useRef, useEffect, FormEvent, KeyboardEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from '@/locales/i18n';
import { portfolioData } from '@/data/portfolio';

type ChatMessage = {
  id: number;
  sender: 'bot' | 'user';
  text: string;
  time: string;
  isMono?: boolean;
  meta?: string;
};

type AvailableModel = {
  provider: string;
  model: string;
  label: string;
  contextLimit: number;
  tokenPct: number | null;
};

const PROVIDER_NAMES: Record<string, string> = {
  nvidia: 'Nvidia',
  groq: 'Groq',
  openrouter: 'OpenRouter',
  deepseek: 'DeepSeek',
  kimi: 'Kimi',
  zai: 'Z.ai',
  gemini: 'Gemini',
  openai: 'OpenAI',
  anthropic: 'Anthropic'
};

const TOOL_ROUTES: Record<string, { label: string; path: string }> = {
  qr: { label: 'QR Generator', path: '/toolbox?tab=dev_tools&sub=qr' },
  json: { label: 'JSON Formatter', path: '/toolbox?tab=dev_tools&sub=json' },
  color: { label: 'Color Picker', path: '/toolbox?tab=dev_tools&sub=color' },
  diff: { label: 'Diff Checker', path: '/toolbox?tab=dev_tools&sub=diff' },
  lorem: { label: 'Lorem Ipsum Generator', path: '/toolbox?tab=dev_tools&sub=lorem' },
  base64: { label: 'Base64 Encoder', path: '/toolbox?tab=dev_tools&sub=base64' },
  unicode: { label: 'Unicode Converter', path: '/toolbox?tab=dev_tools&sub=unicode' },
  gpa: { label: 'GPA Calculator', path: '/toolbox?tab=math&sub=gpa' },
  emi: { label: 'EMI Calculator', path: '/toolbox?tab=math&sub=emi' },
  percentage: { label: 'Percentage Calculator', path: '/toolbox?tab=math&sub=pct' },
  land: { label: 'Land Unit Converter', path: '/toolbox?tab=math&sub=land' },
  calculator: { label: 'Scientific Calculator', path: '/toolbox?tab=math&sub=sci_calc' },
  age: { label: 'Age Calculator', path: '/toolbox?tab=math&sub=age' },
  youtube: { label: 'YouTube Thumbnail Grabber', path: '/toolbox?tab=helpers&sub=yt' },
  videodl: { label: 'Video Downloader', path: '/toolbox?tab=helpers&sub=video_dl' },
  wordcount: { label: 'Word Counter', path: '/toolbox?tab=helpers&sub=word' },
  textcase: { label: 'Text Case Converter', path: '/toolbox?tab=helpers&sub=case' },
  resize: { label: 'Image Resizer', path: '/toolbox?tab=helpers&sub=resize' },
  ats: { label: 'ATS Resume Checker', path: '/toolbox?tab=pdf&sub=ats_checker' },
  wordtopdf: { label: 'Word to PDF', path: '/toolbox?tab=pdf&sub=word_to_pdf' },
  jpgtopdf: { label: 'JPG to PDF', path: '/toolbox?tab=pdf&sub=jpg_to_pdf' },
  mergepdf: { label: 'PDF Merge', path: '/toolbox?tab=pdf&sub=merge' },
  splitpdf: { label: 'PDF Splitter', path: '/toolbox?tab=pdf&sub=split' },
  organize: { label: 'PDF Organizer', path: '/toolbox?tab=pdf&sub=organize' },
  ping: { label: 'Ping Monitor', path: '/toolbox?tab=security&sub=ping' },
  ip: { label: 'IP Lookup', path: '/toolbox?tab=security&sub=ip' },
  dns: { label: 'DNS Diagnostics', path: '/toolbox?tab=security&sub=dns' },
  password: { label: 'Password Generator', path: '/toolbox?tab=security&sub=pwd' },
  hash: { label: 'Hash Generator', path: '/toolbox?tab=security&sub=hash' },
  ssl: { label: 'SSL/TLS Inspector', path: '/toolbox?tab=security&sub=ssl' }
};

function getNeofetchOutput(): string {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  let os = 'Unknown OS';
  if (ua.includes('Windows NT 10')) os = 'Windows 10/11 x86_64';
  else if (ua.includes('Windows NT')) os = 'Windows x86_64';
  else if (ua.includes('Mac OS X')) os = 'macOS';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';
  else if (ua.includes('Linux')) os = 'Linux x86_64';

  let browser = 'Unknown';
  if (ua.includes('Edg/')) browser = 'Microsoft Edge';
  else if (ua.includes('Chrome/')) browser = 'Google Chrome';
  else if (ua.includes('Firefox/')) browser = 'Mozilla Firefox';
  else if (ua.includes('Safari/') && !ua.includes('Chrome')) browser = 'Safari';

  const resolution = typeof screen !== 'undefined' ? `${screen.width}x${screen.height}` : 'N/A';
  const cores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency} cores` : 'N/A';
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown';
  const uptimeSec = typeof performance !== 'undefined' ? Math.floor(performance.now() / 1000) : 0;

  return [
    'guest@rana-ops',
    '--------------',
    `OS: ${os}`,
    `Browser: ${browser}`,
    `Resolution: ${resolution}`,
    `CPU: ${cores}`,
    `Timezone: ${tz}`,
    `Session: ${uptimeSec}s`
  ].join('\n');
}

function getBotReply(query: string, lang: string): { text: string; isMono?: boolean } {
  const cmd = query.trim().toLowerCase();

  if (cmd === 'help') {
    return {
      isMono: true,
      text: [
        '[PORTFOLIO COMMANDS]',
        'about, skills, experience, certifications, education, contact, neofetch, clear',
        '',
        '[TOOLBOX LAUNCHERS]',
        'ping, ip, dns, ssl, password, hash, ats, mergepdf, splitpdf, emi, calculator, json, qr, base64, unicode'
      ].join('\n')
    };
  }

  if (cmd === 'about') {
    return { text: portfolioData.about.description };
  }

  if (cmd === 'skills') {
    return {
      isMono: true,
      text: portfolioData.technicalSkills.categories
        .map((c) => `[${c.title}]\n${c.skills.join(', ')}`)
        .join('\n\n')
    };
  }

  if (cmd === 'experience') {
    return {
      isMono: true,
      text: portfolioData.experience
        .map((e) => `${e.role} — ${e.company} (${e.period})\n${e.location}`)
        .join('\n\n')
    };
  }

  if (cmd === 'certifications') {
    return {
      isMono: true,
      text: portfolioData.educationAndCertifications.certifications
        .map((c) => `✔ ${c.name} (${c.date})`)
        .join('\n')
    };
  }

  if (cmd === 'education') {
    return {
      isMono: true,
      text: portfolioData.educationAndCertifications.education
        .map((e) => `${e.degree}\n${e.institution} (${e.year})`)
        .join('\n\n')
    };
  }

  if (cmd === 'contact') {
    return {
      isMono: true,
      text: [
        `Email:    ${portfolioData.contact.email}`,
        `LinkedIn: ${portfolioData.contact.linkedin}`,
        `GitHub:   ${portfolioData.contact.github}`
      ].join('\n')
    };
  }

  if (cmd === 'neofetch') {
    return { isMono: true, text: getNeofetchOutput() };
  }

  // Conversational natural-language matching
  if (/(hi|hello|hey|salam|assalam|নমস্কার|হ্যালো)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'Hello! Ask me anything or type a terminal command like "help", "experience", "certifications", "neofetch", or "ping".'
          : 'হ্যালো! যেকোনো প্রশ্ন করুন অথবা "help", "experience", "certifications", "ping" কমান্ড লিখুন।'
    };
  }

  if (/(gildan|experience|work|job|career|techants|cobait|quantanite|অভিজ্ঞতা|কাজ)/.test(cmd)) {
    const current = portfolioData.experience[0];
    return {
      text:
        lang === 'en'
          ? `Currently: ${current.role} at ${current.company} (${current.period}, ${current.location}). Previously Support Engineer at Techants Solutions, COBAIT, and Quantanite.`
          : `বর্তমানে: ${current.company}-এ ${current.role} (${current.period})। এর আগে Techants Solutions, COBAIT এবং Quantanite-এ কাজ করেছেন।`
    };
  }

  if (/(cert|az-104|md-102|meta|coursera|education|degree|সার্টিফিকেট|শিক্ষা)/.test(cmd)) {
    const certs = portfolioData.educationAndCertifications.certifications
      .map((c) => `• ${c.name} (${c.date})`)
      .join('\n');
    return {
      text:
        lang === 'en'
          ? `Verified Credentials:\n${certs}`
          : `যাচাইকৃত সার্টিফিকেশন:\n${certs}`
    };
  }

  if (/(project|github|repo|portfolio|lab|প্রজেক্ট|গিটহাব)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? `There are ${portfolioData.projects.length} projects across Network, Endpoint, Cloud, and SecOps. Explore them on Console Home or at ${portfolioData.contact.github}.`
          : `নেটওয়ার্ক, এন্ডপয়েন্ট, ক্লাউড এবং SecOps মিলিয়ে মোট ${portfolioData.projects.length}টি প্রজেক্ট রয়েছে।`
    };
  }

  if (/(hire|contact|email|phone|reach|available|contract|যোগাযোগ|হায়ার)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? `Reach Rana directly at ${portfolioData.contact.email} or via the "Hire Me" page (/contact).`
          : `সরাসরি যোগাযোগ করুন ${portfolioData.contact.email} অথবা "হায়ার মি" পেজে (/contact)।`
    };
  }

  return {
    text:
      lang === 'en'
        ? `Type "help" for terminal commands (about, skills, experience, certifications, neofetch, ping, ip, dns, ssl, emi) or ask a question.`
        : `টার্মিনাল কমান্ড দেখতে "help" লিখুন অথবা যেকোনো প্রশ্ন করুন।`
  };
}

export default function LiveChatWidget() {
  const { lang } = useTranslation();
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [availableModels, setAvailableModels] = useState<AvailableModel[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<string>('auto');
  const [activeModelName, setActiveModelName] = useState<string>('');
  const [activeTokenPct, setActiveTokenPct] = useState<number | null>(null);
  const [gifPlayCount, setGifPlayCount] = useState<number>(0);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: 'bot',
      text: 'Welcome to Cyber Deck | AI-powered space where you can learn & build anything',
      time: 'NOW'
    }
  ]);

  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    setGifPlayCount((c) => c + 1);
  }, [pathname]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/chat')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.models)) {
          setAvailableModels(data.models);
          if (data.models.length <= 1) {
            setSelectedProvider('auto');
          }
        }
      })
      .catch(() => {
        // Ignore when offline or blocked
      });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const TERMINAL_COMMANDS = new Set([
    'help',
    'about',
    'skills',
    'experience',
    'certifications',
    'education',
    'contact',
    'neofetch'
  ]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const cmd = trimmed.toLowerCase();

    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistoryIndex(-1);

    if (cmd === 'clear') {
      setMessages([]);
      setInput('');
      return;
    }

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = { id: Date.now(), sender: 'user', text: trimmed, time };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');

    if (TOOL_ROUTES[cmd]) {
      const tool = TOOL_ROUTES[cmd];
      const botMsg: ChatMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        isMono: true,
        text: `Launching ${tool.label}...`,
        time
      };
      setMessages((prev) => [...prev, botMsg]);
      router.push(tool.path);
      return;
    }

    if (TERMINAL_COMMANDS.has(cmd)) {
      const reply = getBotReply(trimmed, lang);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: reply.text,
          isMono: reply.isMono,
          time
        }
      ]);
      return;
    }

    setIsTyping(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          provider: selectedProvider === 'auto' ? undefined : selectedProvider,
          messages: updatedMessages
            .slice(-10)
            .map((m) => ({ sender: m.sender, text: m.text }))
        })
      });
      const data = await res.json();
      const isAi = Boolean(data?.reply && !data.fallback);
      const replyText = isAi ? data.reply : getBotReply(trimmed, lang).text;
      if (isAi) {
        if (data.provider) setActiveModelName(PROVIDER_NAMES[data.provider] || data.provider);
        else if (data.model) setActiveModelName(data.model);
        if (Array.isArray(data.failedProviders) && data.failedProviders.length > 0) {
          setAvailableModels((prev) => {
            const next = prev.filter((m) => !data.failedProviders.includes(m.provider));
            if (next.length <= 1) setSelectedProvider('auto');
            return next;
          });
        }
        if (typeof data.tokenPct === 'number') {
          setActiveTokenPct(data.tokenPct);
          setAvailableModels((prev) =>
            prev.map((m) =>
              m.provider === data.provider ? { ...m, tokenPct: data.tokenPct } : m
            )
          );
        }
      }
      const providerDisplay = data?.provider ? PROVIDER_NAMES[data.provider] || data.provider : data?.model;
      const meta = isAi
        ? `${providerDisplay}${typeof data.tokenPct === 'number' ? ` · ${data.tokenPct}% avail` : ''}`
        : 'local-fallback';
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: replyText,
          meta,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch {
      const fallback = getBotReply(trimmed, lang);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: fallback.text,
          isMono: fallback.isMono,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = Math.min(historyIndex + 1, cmdHistory.length - 1);
      setHistoryIndex(nextIdx);
      setInput(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const toggleVoiceInput = () => {
    if (typeof window === 'undefined') return;
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          sender: 'bot',
          text:
            lang === 'en'
              ? 'Voice input is not supported in this browser. Please use Chrome or Edge.'
              : 'এই ব্রাউজারে ভয়েস ইনপুট সমর্থিত নয়। অনুগ্রহ করে Chrome বা Edge ব্যবহার করুন।',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event?.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setTimeout(() => inputRef.current?.focus(), 30);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const quickPrompts =
    pathname?.startsWith('/toolbox')
      ? ['help', 'ping', 'neofetch', 'clear']
      : ['help', 'experience', 'certifications', 'neofetch'];

  return (
    <div className="fixed bottom-5 right-5 z-50 font-sans">
      {isOpen && (
        <div
          id="ops-live-chat-panel"
          role="dialog"
          aria-modal="false"
          aria-label="Ops Terminal and Live Chat"
          className="mb-3 w-80 sm:w-96 bg-slate-950/95 backdrop-blur-xl border border-cyan-400/40 rounded-2xl shadow-[0_0_35px_rgba(34,211,238,0.25)] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-slate-900 via-cyan-950/50 to-slate-900 border-b border-cyan-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-cyan-500/15 border border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.3)] shrink-0">
                <img
                  src="/tom-avatar.jpg"
                  alt="Tom"
                  className="w-full h-full object-cover rounded-lg"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-950 animate-pulse" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xs font-mono font-bold text-white tracking-wider">
                  {lang === 'en' ? 'LIVE AGENT' : 'লাইভ এজেন্ট'}
                </div>
                <div className="text-[10px] font-mono text-emerald-400 truncate max-w-[210px]">
                  {(() => {
                    const chosen = availableModels.find((m) => m.provider === selectedProvider);
                    const providerLabel =
                      selectedProvider === 'auto'
                        ? activeModelName || 'Auto'
                        : PROVIDER_NAMES[selectedProvider] || selectedProvider;
                    const pct = chosen?.tokenPct ?? activeTokenPct;
                    return `${providerLabel} · ${pct !== null ? `${pct}% tokens left` : 'Ready'}`;
                  })()}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                launcherRef.current?.focus();
              }}
              aria-label="Close terminal and live chat"
              className="text-slate-400 hover:text-white font-mono text-xs w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-800/80 border border-transparent hover:border-slate-700 transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400"
            >
              ✕
            </button>
          </div>

          {/* Model Selector Bar */}
          <div className="px-3 py-2 bg-slate-900/60 border-b border-slate-800/80 flex items-center justify-between gap-2 font-mono text-[10px]">
            <select
              aria-label="Select AI Provider"
              value={availableModels.length <= 1 ? 'auto' : selectedProvider}
              disabled={availableModels.length <= 1}
              onChange={(e) => setSelectedProvider(e.target.value)}
              className={`flex-1 min-w-0 bg-slate-950/90 border border-slate-800 rounded-md px-2.5 py-1 text-slate-200 focus:outline-none focus:border-cyan-400/60 truncate ${
                availableModels.length <= 1 ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              <option value="auto">Auto</option>
              {availableModels.length > 1 &&
                availableModels.map((m) => (
                  <option key={m.provider} value={m.provider}>
                    {PROVIDER_NAMES[m.provider] || m.provider}
                  </option>
                ))}
            </select>
            <span className="shrink-0 px-2.5 py-1 rounded-md border border-cyan-400/40 bg-cyan-500/10 text-cyan-300 font-bold tracking-wider shadow-[0_0_10px_rgba(34,211,238,0.12)]">
              {(() => {
                const chosen = availableModels.find((m) => m.provider === selectedProvider);
                const pct = chosen?.tokenPct ?? activeTokenPct;
                return pct !== null ? `${pct}% LEFT` : availableModels.length > 0 ? 'AUTO' : 'LOCAL';
              })()}
            </span>
          </div>

          {/* Message Stream */}
          <div
            aria-live="polite"
            className="p-3.5 h-72 overflow-y-auto space-y-3 text-xs bg-[radial-gradient(ellipse_at_top,_rgba(34,211,238,0.06),_transparent_70%)]"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                {msg.id === 1 && msg.sender === 'bot' ? (
                  <div className="w-full rounded-xl p-3.5 bg-gradient-to-br from-cyan-500/15 via-slate-900/95 to-emerald-500/10 border border-cyan-400/40 shadow-[0_0_20px_rgba(34,211,238,0.14)] space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">
                      // CYBER DECK AI CONCIERGE
                    </div>
                    <div className="text-sm font-bold text-white leading-snug">
                      Welcome to <span className="text-cyan-300">Cyber Deck</span>
                    </div>
                    <div className="text-xs text-slate-300 leading-relaxed">
                      AI-powered space where you can <span className="text-emerald-300 font-medium">learn &amp; build anything</span>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`max-w-[90%] rounded-xl px-3.5 py-2.5 whitespace-pre-wrap leading-relaxed ${
                      msg.isMono ? 'font-mono text-[11px]' : ''
                    } ${
                      msg.sender === 'user'
                        ? 'bg-gradient-to-r from-cyan-600/30 to-cyan-500/20 border border-cyan-400/50 text-white shadow-[0_0_12px_rgba(34,211,238,0.12)]'
                        : 'bg-slate-900/90 border border-slate-800 text-slate-200'
                    }`}
                  >
                    {msg.text}
                  </div>
                )}
                <span className="text-[9px] font-mono text-slate-500 mt-1 px-0.5">
                  {msg.time}
                </span>
              </div>
            ))}
            {isTyping && (
              <div className="flex items-start">
                <div className="bg-slate-900/90 border border-cyan-500/30 text-cyan-400 rounded-xl px-3.5 py-2 font-mono text-[11px] animate-pulse">
                  executing...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Command / Chat Input */}
          <form onSubmit={handleSubmit} className="p-2.5 border-t border-slate-800 bg-slate-950/90 flex items-center gap-2">
            <button
              type="button"
              onClick={toggleVoiceInput}
              aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
              title={isListening ? 'Listening... click to stop' : 'Voice input'}
              className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center border transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                isListening
                  ? 'bg-red-500/20 border-red-400 text-red-400 animate-pulse shadow-[0_0_12px_rgba(248,113,113,0.4)]'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
              </svg>
            </button>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleInputKeyDown}
              aria-label="Terminal command or chat message"
              placeholder={isListening ? (lang === 'en' ? 'Listening...' : 'শুনছি...') : (lang === 'en' ? 'Ask or type command (help)...' : 'প্রশ্ন বা কমান্ড লিখুন (help)...')}
              className="flex-1 bg-slate-900/80 border border-slate-800 focus:border-cyan-400 rounded-full px-3.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 outline-none font-mono transition-colors"
            />
            <button
              type="submit"
              aria-label={lang === 'en' ? 'Send message' : 'বার্তা পাঠান'}
              className="w-8 h-8 shrink-0 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center transition-all shadow-[0_0_14px_rgba(37,99,235,0.45)] focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        onMouseEnter={() => {
          if (!isOpen) setGifPlayCount((c) => c + 1);
        }}
        aria-expanded={isOpen}
        aria-controls="ops-live-chat-panel"
        aria-label="Toggle Live Agent"
        className="ml-auto block bg-transparent border-0 p-0 hover:scale-105 transition-transform focus:outline-none focus:ring-2 focus:ring-cyan-400 rounded-xl"
      >
        {isOpen ? (
          <span className="flex items-center gap-2 bg-slate-950/95 border border-cyan-400/50 rounded-full px-4 py-2 text-cyan-400 font-mono text-xs font-bold tracking-wider shadow-[0_0_18px_rgba(34,211,238,0.28)]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
            {lang === 'en' ? 'CLOSE' : 'বন্ধ করুন'}
          </span>
        ) : (
          <img
            src={`/live-agent-btn.gif?p=${gifPlayCount}`}
            alt={lang === 'en' ? 'Live Agent' : 'লাইভ এজেন্ট'}
            className="w-[168px] h-auto object-contain block drop-shadow-[0_0_14px_rgba(34,211,238,0.35)]"
          />
        )}
      </button>
    </div>
  );
}

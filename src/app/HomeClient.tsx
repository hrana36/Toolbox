'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/locales/i18n';
import { portfolioData } from '@/data/portfolio';
import Footer from '@/components/Footer';
import {
  getLocalToolClicks,
  recordToolClick,
  sortToolsByClicks,
  ToolCatalogItem
} from '@/data/toolsCatalog';

type ToolVisualMeta = {
  icon: string;
  badgeEn: string;
  badgeBn: string;
  accent: string;
};

const TOOL_ICON_BY_ID: Record<string, string> = {
  speaking_partner: '🎙️',
  editor: '📝',
  ats_checker: '🎯',
  merge: '📑',
  split: '✂️',
  organize: '🗂️',
  word_to_pdf: '📄',
  jpg_to_pdf: '🖼️',
  resize: '🪪',
  emi: '🏦',
  land: '📐',
  ssl: '🔒',
  dns: '🌐',
  ip: '📍',
  ping: '📡',
  phishing: '🎣',
  bijoy: '🔤'
};

const TAB_VISUAL_DEFAULTS: Record<ToolCatalogItem['tab'], ToolVisualMeta> = {
  helpers: { icon: '⚡', badgeEn: 'AI & Media', badgeBn: 'এআই ও মিডিয়া', accent: 'emerald' },
  pdf: { icon: '📄', badgeEn: 'PDF Suite', badgeBn: 'পিডিএফ টুলস', accent: 'cyan' },
  dev_tools: { icon: '🛠️', badgeEn: 'Dev & Bangla', badgeBn: 'ডেভ ও বাংলা', accent: 'violet' },
  security: { icon: '🛡️', badgeEn: 'Network & Sec', badgeBn: 'নেটওয়ার্ক ও সিকিউরিটি', accent: 'amber' },
  math: { icon: '🧮', badgeEn: 'Calculators', badgeBn: 'ক্যালকুলেটর', accent: 'sky' }
};

function getToolVisualMeta(tool: ToolCatalogItem): ToolVisualMeta {
  const base = TAB_VISUAL_DEFAULTS[tool.tab] || TAB_VISUAL_DEFAULTS.helpers;
  return {
    ...base,
    icon: TOOL_ICON_BY_ID[tool.id] || base.icon
  };
}

export default function Home() {
  const { t, lang } = useTranslation();
  const [latency, setLatency] = useState<number>(0);
  const [online, setOnline] = useState<boolean>(true);
  const [isEncrypted, setIsEncrypted] = useState<boolean>(false);
  const [displayText, setDisplayText] = useState('');
  const [activeTab, setActiveTab] = useState<'Endpoint' | 'Cloud' | 'SecOps' | 'Network'>('Endpoint');
  const [topTools, setTopTools] = useState<(ToolCatalogItem & { clicks: number })[]>(() =>
    sortToolsByClicks({}, 6)
  );

  useEffect(() => {
    document.title = t('home.tab_title');
  }, [lang, t]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOnline(navigator.onLine);
      const isLocalOrSecure = window.location.protocol === 'https:' || 
                             window.location.hostname === 'localhost' || 
                             window.location.hostname === '127.0.0.1';
      setIsEncrypted(isLocalOrSecure);
    }
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const measureLatency = async () => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setLatency(0);
        return;
      }
      try {
        const start = performance.now();
        await fetch('/?ping=' + Date.now(), { method: 'HEAD', cache: 'no-store' });
        const end = performance.now();
        setLatency(Math.round(end - start));
      } catch {
        setLatency(0);
      }
    };

    measureLatency();
    const interval = setInterval(measureLatency, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const localClicks = getLocalToolClicks();
    setTopTools(sortToolsByClicks(localClicks, 6));

    fetch('/api/tool-clicks')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.counts && typeof data.counts === 'object') {
          const merged: Record<string, number> = { ...localClicks };
          for (const [k, v] of Object.entries(data.counts)) {
            const val = Number(v) || 0;
            merged[k] = Math.max(merged[k] || 0, val);
          }
          setTopTools(sortToolsByClicks(merged, 6));
        }
      })
      .catch(() => {
        // Keep localStorage rankings if offline
      });
  }, []);

  const heroSubText = t('home.hero_sub');
  useEffect(() => {
    setDisplayText('');
    let i = 0;
    let active = true;
    const interval = setInterval(() => {
      if (!active) return;
      setDisplayText(heroSubText.slice(0, i + 1));
      i++;
      if (i >= heroSubText.length) {
        clearInterval(interval);
      }
    }, 20);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [heroSubText]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">

      {/* Hero Body */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-6 flex flex-col justify-center">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-6">
          {/* Left Badge: MD-102 */}
          <div className="hidden md:flex w-36 h-36 justify-center items-center flex-shrink-0">
            <a href="https://learn.microsoft.com/en-us/users/hrana36/credentials/4d6346b6185d668b" target="_blank" rel="noopener noreferrer">
              <img
                src="/md-102.png"
                alt="MD-102 Badge"
                width={112}
                height={112}
                decoding="async"
                className="w-28 h-28 object-contain cyber-glow rounded-full p-1 border border-slate-800/40 bg-slate-950/20 hover:scale-110 transition-transform duration-300 cursor-pointer"
              />
            </a>
          </div>

          {/* Center Content */}
          <div className="text-center max-w-3xl flex-1">
            <div className="relative inline-block max-w-full min-h-[34px] bg-slate-900/60 border border-slate-800 rounded px-3 sm:px-4 py-2 font-mono text-[11px] sm:text-xs sm:whitespace-nowrap text-emerald-400 mb-6 cyber-glow text-left">
              <span className="invisible select-none" aria-hidden="true">
                {heroSubText}_
              </span>
              <span className="absolute inset-0 px-3 sm:px-4 py-2">
                {displayText}
                <span className="animate-pulse ml-0.5 font-bold">_</span>
              </span>
            </div>

            {/* Mobile Badges Row (only shown on small screens) */}
            <div className="flex md:hidden justify-center items-center gap-6 mb-6">
              <a href="https://learn.microsoft.com/en-us/users/hrana36/credentials/4d6346b6185d668b" target="_blank" rel="noopener noreferrer">
                <img
                  src="/md-102.png"
                  alt="MD-102 Badge"
                  width={80}
                  height={80}
                  decoding="async"
                  className="w-20 h-20 object-contain cyber-glow rounded-full p-1 border border-slate-800/40 bg-slate-950/20 hover:scale-110 transition-transform duration-300 cursor-pointer"
                />
              </a>
              <a href="https://learn.microsoft.com/en-us/users/hrana36/credentials/905350cf839de8be" target="_blank" rel="noopener noreferrer">
                <img
                  src="/az-104.png"
                  alt="AZ-104 Badge"
                  width={80}
                  height={80}
                  decoding="async"
                  className="w-20 h-20 object-contain cyber-glow rounded-full p-1 border border-slate-800/40 bg-slate-950/20 hover:scale-110 transition-transform duration-300 cursor-pointer"
                />
              </a>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-6 leading-tight">
              {lang === 'en' ? 'Systems & Security Center' : 'সিস্টেম ও সিকিউরিটি সেন্টার'}
            </h1>
            <p className="text-lg text-slate-400 leading-relaxed">
              {t('home.description')}
            </p>
          </div>

          {/* Right Badge: AZ-104 */}
          <div className="hidden md:flex w-36 h-36 justify-center items-center flex-shrink-0">
            <a href="https://learn.microsoft.com/en-us/users/hrana36/credentials/905350cf839de8be" target="_blank" rel="noopener noreferrer">
              <img
                src="/az-104.png"
                alt="AZ-104 Badge"
                width={112}
                height={112}
                decoding="async"
                className="w-28 h-28 object-contain cyber-glow rounded-full p-1 border border-slate-800/40 bg-slate-950/20 hover:scale-110 transition-transform duration-300 cursor-pointer"
              />
            </a>
          </div>
        </div>

        {/* Internal SEO / AEO Dynamic Most-Clicked Utilities Hub */}
        <section
          aria-label={lang === 'en' ? 'Most Clicked Free Client-Side Utilities' : 'সর্বাধিক ব্যবহৃত ফ্রি টুলবক্স ডিরেক্টরি'}
          className="relative overflow-hidden bg-gradient-to-br from-slate-900/70 via-slate-950/90 to-cyan-950/20 border border-cyan-500/25 rounded-xl p-5 md:p-6 mb-6 shadow-[0_0_30px_rgba(6,182,212,0.08)]"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-800/80 pb-4 mb-5">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {lang === 'en' ? '100% FREE · ZERO UPLOAD' : '১০০% ফ্রি · সম্পূর্ণ প্রাইভেট'}
                </span>
                {topTools.some((item) => item.clicks > 0) && (
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
                    {lang === 'en' ? '🔥 MOST POPULAR' : '🔥 সর্বাধিক জনপ্রিয়'}
                  </span>
                )}
              </div>
              <h2 className="text-lg md:text-xl font-bold text-white tracking-tight">
                {lang === 'en'
                  ? 'Free AI & Cyber Deck Utilities'
                  : 'ফ্রি এআই ও সাইবার ডেক ইউটিলিটি টুলবক্স'}
              </h2>
              <p className="text-xs text-slate-400">
                {lang === 'en'
                  ? 'Practice spoken English with AI, edit PDFs, check ATS resumes, and run network & BD tools right in your browser.'
                  : 'এআই-এর সাথে ইংরেজি স্পিকিং প্র্যাকটিস, পিডিএফ এডিট, ATS রিজিউম চেক এবং নেটওয়ার্ক ও বাংলাদেশি টুলস ব্যবহার করুন।' }
              </p>
            </div>
            <Link
              href="/toolbox"
              className="inline-flex items-center justify-center gap-2 shrink-0 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono text-xs font-bold transition-all shadow-[0_0_16px_rgba(34,211,238,0.35)] hover:shadow-[0_0_22px_rgba(34,211,238,0.55)]"
            >
              <span>{lang === 'en' ? 'Explore All Tools' : 'সব টুল দেখুন'}</span>
              <span>→</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {topTools.map((tool, index) => {
              const meta = getToolVisualMeta(tool);
              const isFeatured = index === 0 || tool.id === 'speaking_partner';
              return (
                <Link
                  key={tool.id}
                  href={tool.href}
                  onClick={() => recordToolClick(tool.id)}
                  className={`group relative flex flex-col justify-between min-h-[168px] rounded-xl p-4 border transition-all duration-200 hover:-translate-y-0.5 ${
                    isFeatured
                      ? 'bg-gradient-to-br from-emerald-950/35 via-slate-900/90 to-slate-950 border-emerald-500/40 hover:border-emerald-400 hover:shadow-[0_0_22px_rgba(16,185,129,0.18)]'
                      : 'bg-slate-950/80 border-slate-800/90 hover:border-cyan-400/60 hover:bg-slate-900/80 hover:shadow-[0_0_20px_rgba(34,211,238,0.12)]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg shrink-0 border ${
                            isFeatured
                              ? 'bg-emerald-500/15 border-emerald-400/40'
                              : 'bg-slate-900 border-slate-700/80 group-hover:border-cyan-400/40'
                          }`}
                        >
                          {meta.icon}
                        </span>
                        <div className="min-w-0">
                          <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                            {lang === 'en' ? meta.badgeEn : meta.badgeBn}
                          </span>
                          <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors leading-snug">
                            {lang === 'en' ? tool.labelEn : tool.labelBn}
                          </h3>
                        </div>
                      </div>
                      {tool.clicks > 0 ? (
                        <span className="shrink-0 text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                          {tool.clicks} {lang === 'en' ? 'uses' : 'বার'}
                        </span>
                      ) : isFeatured ? (
                        <span className="shrink-0 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          {lang === 'en' ? 'NEW' : 'নতুন'}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 min-h-[2.45rem]">
                      {lang === 'en' ? tool.seoDescEn : tool.seoDescBn}
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-800/70 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-500 group-hover:text-slate-300 transition-colors">
                      {lang === 'en' ? 'Instant · No Sign-up' : 'তাৎক্ষণিক · লগইন ছাড়াই'}
                    </span>
                    <span className="text-cyan-400 group-hover:translate-x-0.5 transition-transform font-semibold">
                      {lang === 'en' ? 'Launch →' : 'চালু করুন →'}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Projects Section */}
        <section className="bg-slate-900/20 border border-slate-900 rounded-lg p-5 mb-6 cyber-glow">
          <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold font-mono text-cyan-400 uppercase tracking-wider">
                {t('home.project_title')}
              </h2>
              <p className="text-xs text-slate-400">
                {t('home.project_desc')}
              </p>
            </div>

            {/* Terminal Category Tabs */}
            <div className="flex flex-wrap gap-2 font-mono text-xs">
              {(['Endpoint', 'Cloud', 'SecOps', 'Network'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 rounded border transition-all ${
                    activeTab === tab
                      ? 'bg-cyan-500/10 border-cyan-400 text-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.2)]'
                      : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {tab.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {portfolioData.projects
              .filter((p) => p.category === activeTab)
              .map((project, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950/60 border border-slate-800 rounded p-4 flex flex-col justify-between hover:border-cyan-500/50 transition-colors animate-[fadeIn_0.3s_ease-out]"
                >
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">
                      // {project.category}
                    </span>
                    <h3 className="text-sm font-bold text-white mb-2">{project.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mb-4">{project.description}</p>
                  </div>
                  <div>
                    {/* Tech Badges */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {project.tech.map((techItem) => (
                        <span
                          key={techItem}
                          className="bg-slate-900 text-slate-300 border border-slate-800 text-[9px] px-1.5 py-0.5 rounded font-mono"
                        >
                          {techItem}
                        </span>
                      ))}
                    </div>
                      <a 
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block border border-cyan-500/30 hover:border-cyan-400 bg-cyan-500/5 hover:bg-cyan-500/10 text-cyan-400 hover:text-cyan-300 font-mono text-[10px] uppercase tracking-wider px-3.5 py-1.5 rounded transition-all duration-300 shadow-[0_0_8px_rgba(34,211,238,0.1)] hover:shadow-[0_0_12px_rgba(34,211,238,0.3)]"
                      >
                        {t('about.launch_lab')} &rarr;
                      </a>
                  </div>
                </div>
              ))}
          </div>
        </section>

        {/* Dynamic Status Grid */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs">
          <div className="bg-slate-900/40 border border-slate-800 rounded p-4 flex flex-col justify-between cyber-glow">
            <span className="text-slate-500 uppercase">{t('home.pinger_latency')}</span>
            <span className={`text-lg font-bold mt-2 ${latency > 0 ? 'text-cyan-400' : 'text-slate-500'}`}>
              {latency > 0 ? `${latency}ms` : '---'}
            </span>
          </div>
          <div className="bg-slate-900/40 border border-slate-800 rounded p-4 flex flex-col justify-between cyber-glow">
            <span className="text-slate-500 uppercase">{t('home.pinger_shields')}</span>
            <span className={`text-lg font-bold mt-2 ${online ? 'text-emerald-400' : 'text-red-400'}`}>
              {online ? t('home.status_nominal') : t('home.status_offline_shields')}
            </span>
          </div>
          <div className="bg-slate-900/40 border border-slate-800 rounded p-4 flex flex-col justify-between cyber-glow">
            <span className="text-slate-500 uppercase">{t('home.pinger_vpn')}</span>
            <span className="text-lg font-bold mt-2 text-cyan-400">
              {isEncrypted ? t('home.status_encrypted') : t('home.status_direct')}
            </span>
          </div>
          <div className="bg-slate-900/40 border border-slate-800 rounded p-4 flex flex-col justify-between cyber-glow">
            <span className="text-slate-500 uppercase">{t('home.pinger_status')}</span>
            <span className={`text-lg font-bold mt-2 ${online ? 'text-emerald-400' : 'text-red-400'}`}>
              {online ? t('home.status_online') : t('home.status_offline')}
            </span>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

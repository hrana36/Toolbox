'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/locales/i18n';

type MonetizationContext = 'pdf' | 'security' | 'dev_tools' | 'math' | 'helpers' | 'blog';

const BMC_URL = process.env.NEXT_PUBLIC_BMC_URL || process.env.NEXT_PUBLIC_SUPPORT_URL || '';
const KOFI_URL = process.env.NEXT_PUBLIC_KOFI_URL || '';
const BKASH_NUMBER = process.env.NEXT_PUBLIC_BKASH_NUMBER || '01621892727';
const NAGAD_NUMBER = process.env.NEXT_PUBLIC_NAGAD_NUMBER || '';
const BKASH_QR = process.env.NEXT_PUBLIC_BKASH_QR || '/bangla-qr.jpg';
const NAGAD_QR = process.env.NEXT_PUBLIC_NAGAD_QR || '';

export default function MonetizationBar({ context = 'blog' }: { context?: MonetizationContext }) {
  const { lang } = useTranslation();
  const [isTipOpen, setIsTipOpen] = useState(false);
  const [isCoursesOpen, setIsCoursesOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (value: string, id: string) => {
    if (!value || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getCopy = () => {
    if (context === 'security') {
      return {
        enTitle: 'Need help fixing SSL, DNS, SPF/DMARC, or Microsoft 365 security?',
        bnTitle: 'SSL, DNS, SPF/DMARC বা Microsoft 365 সিকিউরিটি সমস্যায় সাহায্য প্রয়োজন?',
        enSub: 'Book a quick 1-on-1 infrastructure or security audit with Habibur Rahaman Rana (AZ-104).',
        bnSub: 'দ্রুত ১-অন-১ সিকিউরিটি ও সার্ভার অডিটের জন্য যোগাযোগ করুন (AZ-104 সার্টিফায়েড)।'
      };
    }
    if (context === 'pdf') {
      return {
        enTitle: 'Want a 1-on-1 IT Resume Review or L1/L2 Mock Interview?',
        bnTitle: '১-অন-১ আইটি রেজুমে রিভিউ বা L1/L2 মক ইন্টারভিউ চান?',
        enSub: 'Get tailored ATS bullet points, career roadmap feedback, or hands-on troubleshooting coaching.',
        bnSub: 'পেশাদার ATS রেজুমে ফিডব্যাক এবং বাস্তব ইন্টারভিউ প্রস্তুতির জন্য বুক করুন।'
      };
    }
    return {
      enTitle: 'Need Cloud, Entra ID, or IT Infrastructure Consulting?',
      bnTitle: 'ক্লাউড, Entra ID বা আইটি ইনফ্রাস্ট্রাকচার কনসালটেশন প্রয়োজন?',
      enSub: 'Available for M365/Azure administration, endpoint security (EDR), and automated patching setups.',
      bnSub: 'M365/Azure অ্যাডমিনিস্ট্রেশন, এন্ডপয়েন্ট সিকিউরিটি (EDR) ও সার্ভার অটোমেশনের জন্য যোগাযোগ করুন।'
    };
  };

  const copy = getCopy();

  return (
    <aside
      aria-label={lang === 'en' ? 'Consulting and Support Tip Jar' : 'কনসালটেশন ও সাপোর্ট'}
      className="mt-6 rounded-xl border border-cyan-500/25 bg-gradient-to-r from-slate-900/90 via-cyan-950/20 to-slate-900/90 p-4 md:p-5 cyber-glow"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
            {lang === 'en' ? '// PRO SERVICES & FREE TOOL TIP JAR' : '// প্রো সার্ভিস ও ফ্রি টুল সাপোর্ট'}
          </div>
          <h3 className="text-sm font-bold text-white">
            {lang === 'en' ? copy.enTitle : copy.bnTitle}
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            {lang === 'en' ? copy.enSub : copy.bnSub}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 font-mono text-xs">
          <Link
            href="/contact"
            className="px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition-colors shadow-[0_0_12px_rgba(34,211,238,0.3)]"
          >
            {lang === 'en' ? 'Book an IT / Security Fix →' : 'সার্ভিস বুক করুন →'}
          </Link>

          <button
            type="button"
            onClick={() => setIsTipOpen((v) => !v)}
            aria-expanded={isTipOpen}
            className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-900 border border-emerald-500/40 text-emerald-300 hover:text-emerald-200 transition-colors"
          >
            {lang === 'en' ? '☕ Support Free Tools' : '☕ ফ্রি টুলস সাপোর্ট করুন'}
          </button>
        </div>
      </div>

      {/* Fresh Graduate Classes & Crash Courses Section */}
      <div className="mt-4 pt-4 border-t border-slate-800/80">
        <div className="rounded-lg border border-emerald-500/30 bg-gradient-to-r from-emerald-950/30 via-slate-950/90 to-cyan-950/20 p-3.5 md:p-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {lang === 'en'
                  ? 'FRESH GRADUATE CAREER LAUNCHPAD · LIVE CLASSES & CRASH COURSES'
                  : 'ফ্রেশ গ্র্যাজুয়েট ক্যারিয়ার লঞ্চপ্যাড · লাইভ ক্লাস ও ক্র্যাশ কোর্স'}
              </div>
              <h4 className="text-sm font-bold text-white">
                {lang === 'en'
                  ? '🎓 Land Your 1st Industry Job — Learn Directly from Industry Experts'
                  : '🎓 আপনার প্রথম চাকরি নিশ্চিত করুন — ইন্ডাস্ট্রি এক্সপার্টদের সাথে সরাসরি শিখুন'}
              </h4>
              <p className="text-xs text-slate-300/90 leading-relaxed">
                {lang === 'en'
                  ? 'Enroll in guided classes & crash courses built for fresh graduates: real-world IT/cloud labs, ATS resume & LinkedIn optimization, spoken English confidence, and mock interviews.'
                  : 'ফ্রেশ গ্র্যাজুয়েটদের জন্য বিশেষভাবে তৈরি লাইভ ক্লাস ও ক্র্যাশ কোর্সে যুক্ত হোন: বাস্তব আইটি/ক্লাউড ল্যাব, ATS রেজুমে ও লিংকডইন অপ্টিমাইজেশন, ইংরেজি স্পিকিং এবং মক ইন্টারভিউ প্রস্তুতি।'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0 font-mono text-xs">
              <button
                type="button"
                onClick={() => setIsCoursesOpen((v) => !v)}
                aria-expanded={isCoursesOpen}
                className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-colors shadow-[0_0_12px_rgba(16,185,129,0.3)]"
              >
                {isCoursesOpen
                  ? (lang === 'en' ? 'Hide Tracks' : 'বিস্তারিত লুকান')
                  : (lang === 'en' ? 'Explore Classes & Enroll →' : 'কোর্স দেখুন ও এনরোল করুন →')}
              </button>
            </div>
          </div>

          {isCoursesOpen && (
            <div className="mt-4 pt-3.5 border-t border-emerald-500/20 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3 space-y-1.5">
                  <div className="text-[10px] font-mono uppercase text-cyan-400">
                    {lang === 'en' ? 'Track 01 · 4-Week Crash Course' : 'ট্র্যাক ০১ · ৪-সপ্তাহের ক্র্যাশ কোর্স'}
                  </div>
                  <div className="font-bold text-white">
                    {lang === 'en' ? 'First-Job Readiness Bootcamp' : 'ফার্স্ট-জব রেডিনেস বুটক্যাম্প'}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {lang === 'en'
                      ? 'ATS-ready CV building, LinkedIn recruiter visibility, workplace communication & HR/technical interview drills.'
                      : 'ATS-বান্ধব সিভি তৈরি, লিংকডইন প্রোফাইল অপ্টিমাইজেশন, অফিস কমিউনিকেশন ও ইন্টারভিউ প্র্যাকটিস।'}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3 space-y-1.5">
                  <div className="text-[10px] font-mono uppercase text-emerald-400">
                    {lang === 'en' ? 'Track 02 · Hands-On Labs' : 'ট্র্যাক ০২ · প্র্যাকটিক্যাল ল্যাব'}
                  </div>
                  <div className="font-bold text-white">
                    {lang === 'en' ? 'L1/L2 IT Support & Cloud Ops' : 'L1/L2 আইটি সাপোর্ট ও ক্লাউড অপস'}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {lang === 'en'
                      ? 'Active Directory, Microsoft 365, Entra ID, Azure basics, DNS/SSL troubleshooting & live ticketing workflows.'
                      : 'Active Directory, Microsoft 365, Entra ID, Azure বেসিকস, নেটওয়ার্ক/DNS ট্রাবলশুটিং ও টিকেটিং।'}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3 space-y-1.5">
                  <div className="text-[10px] font-mono uppercase text-amber-300">
                    {lang === 'en' ? 'Track 03 · Expert Mentorship' : 'ট্র্যাক ০৩ · এক্সপার্ট মেন্টরশিপ'}
                  </div>
                  <div className="font-bold text-white">
                    {lang === 'en' ? 'Learn from Industry Experts' : 'ইন্ডাস্ট্রি এক্সপার্টদের গাইডলাইন'}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {lang === 'en'
                      ? 'Direct Q&A with practicing engineers, real production incident walkthroughs & personalized career roadmaps.'
                      : 'কর্মরত ইঞ্জিনিয়ারদের সাথে সরাসরি প্রশ্নোত্তর, প্রোডাকশন কেস স্টাডি ও ব্যক্তিগত ক্যারিয়ার রোডম্যাপ।'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-xs">
                <span className="text-[11px] text-slate-400">
                  {lang === 'en'
                    ? 'Weekend & evening online batches available for Bangladeshi students & fresh graduates.'
                    : 'বাংলাদেশি শিক্ষার্থী ও ফ্রেশ গ্র্যাজুয়েটদের জন্য সাপ্তাহিক ও সন্ধ্যাকালীন অনলাইন ব্যাচ।'}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href="mailto:hrana36@gmail.com?subject=Fresh%20Graduate%20Crash%20Course%20Enrollment"
                    className="px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-colors"
                  >
                    {lang === 'en' ? 'Enroll via Email ↗' : 'ইমেইলে এনরোল করুন ↗'}
                  </a>
                  <a
                    href="/register"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-cyan-300 transition-colors"
                  >
                    {lang === 'en' ? 'Reserve Seat / Register ↗' : 'সিট বুক / রেজিস্ট্রেশন করুন ↗'}
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {isTipOpen && (
        <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-3">
          <div className="text-xs text-slate-300 font-mono">
            {lang === 'en'
              ? 'Enjoying the zero-upload PDF, ATS, Bijoy, Land & Security tools? Support keeping them free:'
              : 'ফ্রি পিডিএফ, ATS, বিজয়, জমির হিসাব ও সিকিউরিটি টুলস ভালো লাগলে সাপোর্ট করতে পারেন:'}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
            {/* International Tip Card (Buy Me a Coffee / Ko-fi) */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                {lang === 'en' ? 'Global Support (Card / PayPal)' : 'আন্তর্জাতিক সাপোর্ট (কার্ড / PayPal)'}
              </div>
              <div className="flex flex-wrap gap-2">
                {BMC_URL && (
                  <a
                    href={BMC_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold transition-colors"
                  >
                    Buy Me a Coffee ↗
                  </a>
                )}
                {KOFI_URL && (
                  <a
                    href={KOFI_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold transition-colors"
                  >
                    Support on Ko-fi ↗
                  </a>
                )}
                {!BMC_URL && !KOFI_URL && (
                  <a
                    href="mailto:hrana36@gmail.com?subject=Support%20Free%20Toolbox"
                    className="px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-amber-400/40 text-amber-300 transition-colors"
                  >
                    {lang === 'en' ? 'Payoneer / Wise via Email ↗' : 'Payoneer / Wise (ইমেইল) ↗'}
                  </a>
                )}
              </div>
            </div>

            {/* Bangladesh Tip Card (bKash / Nagad + optional QR) */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-pink-400">
                {lang === 'en' ? 'Bangladesh Support (bKash / Nagad)' : 'বাংলাদেশ সাপোর্ট (বিকাশ / নগদ)'}
              </div>

              {(BKASH_NUMBER || NAGAD_NUMBER || BKASH_QR || NAGAD_QR) ? (
                <div className="space-y-2">
                  {BKASH_NUMBER && (
                    <div className="flex items-center justify-between gap-2 bg-slate-900/90 border border-pink-500/30 rounded px-2.5 py-1.5">
                      <span className="text-pink-300">bKash: {BKASH_NUMBER}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(BKASH_NUMBER, 'bkash')}
                        className="text-[10px] px-2 py-0.5 rounded bg-pink-500/20 text-pink-200 hover:bg-pink-500/30"
                      >
                        {copiedId === 'bkash' ? (lang === 'en' ? 'Copied!' : 'কপি হয়েছে!') : (lang === 'en' ? 'Copy' : 'কপি')}
                      </button>
                    </div>
                  )}
                  {NAGAD_NUMBER && (
                    <div className="flex items-center justify-between gap-2 bg-slate-900/90 border border-orange-500/30 rounded px-2.5 py-1.5">
                      <span className="text-orange-300">Nagad: {NAGAD_NUMBER}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(NAGAD_NUMBER, 'nagad')}
                        className="text-[10px] px-2 py-0.5 rounded bg-orange-500/20 text-orange-200 hover:bg-orange-500/30"
                      >
                        {copiedId === 'nagad' ? (lang === 'en' ? 'Copied!' : 'কপি হয়েছে!') : (lang === 'en' ? 'Copy' : 'কপি')}
                      </button>
                    </div>
                  )}
                  {(BKASH_QR || NAGAD_QR) && (
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {BKASH_QR && (
                        <div className="flex items-center gap-3">
                          <a href={BKASH_QR} target="_blank" rel="noopener noreferrer" title="Click to enlarge Bangla QR">
                            <img
                              src={BKASH_QR}
                              alt="bKash & Bangla QR Code (01621892727)"
                              className="w-28 h-36 object-contain rounded-lg border border-pink-500/40 bg-white p-1 hover:scale-105 transition-transform"
                            />
                          </a>
                          <span className="text-[11px] text-slate-400 leading-relaxed max-w-[180px]">
                            {lang === 'en'
                              ? 'Scan with bKash or any Bangla QR Bank App (Send Money).'
                              : 'বিকাশ বা যেকোনো ব্যাংক অ্যাপ দিয়ে Bangla QR স্ক্যান করে সেন্ড মানি করুন।'}
                          </span>
                        </div>
                      )}
                      {NAGAD_QR && (
                        <img src={NAGAD_QR} alt="Nagad QR" className="w-24 h-24 rounded border border-orange-500/30 bg-white p-1" />
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>
                    {lang === 'en'
                      ? 'Send Money / Tip via bKash or Nagad — contact hrana36@gmail.com for number/QR.'
                      : 'বিকাশ বা নগদে Send Money / সাপোর্ট পাঠাতে hrana36@gmail.com-এ যোগাযোগ করুন।'}
                  </span>
                  <Link href="/contact" className="text-pink-300 hover:text-pink-200 underline">
                    {lang === 'en' ? 'Request QR' : 'QR নিন'}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

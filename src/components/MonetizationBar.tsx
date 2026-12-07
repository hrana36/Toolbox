'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/locales/i18n';

type MonetizationContext = 'pdf' | 'security' | 'dev_tools' | 'math' | 'helpers' | 'blog';

const SUPPORT_URL = process.env.NEXT_PUBLIC_SUPPORT_URL || '';

export default function MonetizationBar({ context = 'blog' }: { context?: MonetizationContext }) {
  const { lang } = useTranslation();
  const [showSupportInfo, setShowSupportInfo] = useState(false);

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
      aria-label={lang === 'en' ? 'Consulting and Support' : 'কনসালটেশন ও সাপোর্ট'}
      className="mt-6 rounded-xl border border-cyan-500/25 bg-gradient-to-r from-slate-900/90 via-cyan-950/20 to-slate-900/90 p-4 md:p-5 cyber-glow"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
            {lang === 'en' ? '// PRO SERVICES & FREE TOOL SUPPORT' : '// প্রো সার্ভিস ও ফ্রি টুল সাপোর্ট'}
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

          {SUPPORT_URL ? (
            <a
              href={SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-900 border border-emerald-500/40 text-emerald-300 hover:text-emerald-200 transition-colors"
            >
              {lang === 'en' ? 'Support Free Tools' : 'ফ্রি টুলস সাপোর্ট করুন'}
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setShowSupportInfo((v) => !v)}
              className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-900 border border-emerald-500/40 text-emerald-300 hover:text-emerald-200 transition-colors"
            >
              {lang === 'en' ? 'Support Free Tools' : 'ফ্রি টুলস সাপোর্ট করুন'}
            </button>
          )}
        </div>
      </div>

      {!SUPPORT_URL && showSupportInfo && (
        <div className="mt-3 pt-3 border-t border-slate-800/80 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2 font-mono">
          <span>
            {lang === 'en'
              ? 'Keep all 30+ tools ad-light & free — reach out at hrana36@gmail.com for Payoneer, Wise, or bKash support details.'
              : 'সব ৩০+ ফ্রি টুলস চালু রাখতে সহযোগিতা করুন — Payoneer, Wise বা bKash সাপোর্টের জন্য hrana36@gmail.com-এ যোগাযোগ করুন।'}
          </span>
          <a
            href="mailto:hrana36@gmail.com?subject=Support%20Free%20Toolbox"
            className="text-cyan-400 hover:text-cyan-300 underline"
          >
            hrana36@gmail.com
          </a>
        </div>
      )}
    </aside>
  );
}

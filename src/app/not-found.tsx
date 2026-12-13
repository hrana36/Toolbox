'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/locales/i18n';
import Footer from '@/components/Footer';

export default function NotFound() {
  const { t, lang } = useTranslation();

  useEffect(() => {
    document.title = lang === 'en' ? 'Rana | 404 - Not Found' : 'রানা | ৪০৪ - পাওয়া যায়নি';
  }, [lang]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <main className="flex-1 max-w-md mx-auto w-full px-4 py-4 md:py-6 flex flex-col justify-center text-center">
        <div className="bg-slate-900/30 border border-slate-800 rounded-lg p-6 md:p-8 cyber-glow space-y-4 font-mono">
          <span className="text-red-400 text-3xl font-bold block mb-2">[ 404: NOT_FOUND ]</span>
          <h1 className="text-lg text-white font-mono uppercase mb-4">
            {t('notFound.title')}
          </h1>
          <p className="text-xs text-slate-400 leading-relaxed mb-6">
            {t('notFound.message')}
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-block bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-cyan-400 font-bold px-5 py-2.5 rounded transition-all"
            >
              &laquo; {t('notFound.homeLink')}
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

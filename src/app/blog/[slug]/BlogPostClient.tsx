'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/locales/i18n';
import { blogPosts } from '@/data/blog';
import MonetizationBar from '@/components/MonetizationBar';

export default function BlogPostClient({ slug }: { slug: string }) {
  const { t, lang } = useTranslation();
  const [copiedUrl, setCopiedUrl] = useState(false);
  const post = blogPosts.find((p) => p.slug === slug);

  useEffect(() => {
    if (post) {
      document.title = `Rana | ${post.title.substring(0, 45)}`;
    }
  }, [post]);

  if (!post) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center font-mono">
        <span className="text-red-400 text-lg">{t('blog.error_title')}</span>
        <Link href="/blog" className="text-cyan-400 mt-4 hover:underline">&laquo; {t('blog.error_back')}</Link>
      </div>
    );
  }

  const shareUrl = `https://toolbox-ten-omega.vercel.app/blog/${post.slug}`;

  const handleCopyUrl = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">

      {/* Body */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-4 md:py-6 flex flex-col justify-center">
        <div className="mb-4">
          <Link href="/blog" className="text-cyan-400 hover:underline font-mono text-xs">&laquo; {t('blog.back')}</Link>
        </div>

        <article className="bg-slate-900/30 border border-slate-800 rounded-lg p-5 md:p-6 cyber-glow space-y-4">
          <header className="border-b border-slate-950 pb-3">
            <div className="flex items-center space-x-4 font-mono text-[10px] text-slate-500 mb-2">
              <span>{post.date}</span>
              <span>•</span>
              <span>{post.category}</span>
              <span>•</span>
              <span className={
                post.severity === 'HIGH'
                  ? 'text-red-400'
                  : post.severity === 'MEDIUM'
                    ? 'text-yellow-400'
                    : 'text-cyan-400'
              }>{t('blog.severity_label')}: {post.severity}</span>
            </div>
            <h1 className="text-2xl font-bold font-mono text-white leading-tight">
              {post.title}
            </h1>
          </header>

          <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-sans space-y-4">
            {post.content}
          </div>

          <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px]">
            <div className="flex flex-wrap gap-2">
              <Link href="/toolbox?tab=security&sub=ssl" className="bg-slate-950 hover:bg-slate-900 border border-cyan-500/30 text-cyan-300 px-3 py-1 rounded transition-colors">
                {lang === 'en' ? 'Open SSL & DNS Diagnostics →' : 'SSL ও DNS টুল খুলুন →'}
              </Link>
              <Link href="/toolbox?tab=pdf&sub=ats_checker" className="bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-300 px-3 py-1 rounded transition-colors">
                {lang === 'en' ? 'Free Toolbox Utilities' : 'ফ্রি টুলবক্স'}
              </Link>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 hover:text-white px-2.5 py-1 rounded transition-colors"
              >
                {lang === 'en' ? 'Share LinkedIn' : 'LinkedIn শেয়ার'}
              </a>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 hover:text-emerald-300 px-2.5 py-1 rounded transition-colors"
              >
                {copiedUrl ? (lang === 'en' ? 'Link Copied!' : 'কপি হয়েছে!') : (lang === 'en' ? 'Copy Link' : 'লিংক কপি')}
              </button>
            </div>
          </div>
        </article>
        <MonetizationBar context="blog" />
      </main>

      <footer className="border-t border-slate-900 bg-slate-950/80 py-4 px-6 text-sm font-mono mt-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-slate-500">&copy; {new Date().getFullYear()} RANA. {t('footer.copyright')}</div>
          <div className="flex space-x-6 text-xs">
            <a href="https://www.linkedin.com/in/hrana36/" target="_blank" rel="me noopener noreferrer" className="text-slate-400 hover:text-white">LinkedIn</a>
            <a href="https://github.com/hrana36" target="_blank" rel="me noopener noreferrer" className="text-slate-400 hover:text-white">GitHub</a>
            <a href="https://drive.google.com/drive/folders/1B5yzng9PwpBvF2d7s9lpbXqcVRZ3gGPn?usp=sharing" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white">{t('footer.download_cv')}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

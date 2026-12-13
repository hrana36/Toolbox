'use client';

import Link from 'next/link';
import { useTranslation } from '@/locales/i18n';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-slate-900 bg-slate-950/80 py-4 px-6 text-sm font-mono mt-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="text-slate-500">
          &copy; {new Date().getFullYear()} RANA. {t('footer.copyright')}
        </div>
        <div className="flex flex-wrap justify-center gap-5 text-xs">
          <Link href="/toolbox" className="text-slate-400 hover:text-white">
            {t('nav.toolbox')}
          </Link>
          <Link href="/tools" className="text-slate-400 hover:text-white">
            All Tools
          </Link>
          <Link href="/blog" className="text-slate-400 hover:text-white">
            {t('nav.blog')}
          </Link>
          <Link href="/faq" className="text-slate-400 hover:text-white">
            FAQ
          </Link>
          <Link href="/privacy-policy" className="text-slate-400 hover:text-white">
            Privacy Policy
          </Link>
          <Link href="/terms" className="text-slate-400 hover:text-white">
            Terms
          </Link>
          <Link href="/contact" className="text-slate-400 hover:text-white">
            Contact
          </Link>
          <a href="/feed.xml" className="text-slate-400 hover:text-white">
            RSS
          </a>
          <a
            href="https://www.linkedin.com/in/hrana36/"
            target="_blank"
            rel="me noopener noreferrer"
            className="text-slate-400 hover:text-white"
          >
            LinkedIn
          </a>
          <a
            href="https://github.com/hrana36"
            target="_blank"
            rel="me noopener noreferrer"
            className="text-slate-400 hover:text-white"
          >
            GitHub
          </a>
          <a
            href="https://drive.google.com/drive/folders/1B5yzng9PwpBvF2d7s9lpbXqcVRZ3gGPn?usp=sharing"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 hover:text-white"
          >
            {t('footer.download_cv')}
          </a>
        </div>
      </div>
    </footer>
  );
}

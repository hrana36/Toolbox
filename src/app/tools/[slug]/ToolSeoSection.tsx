'use client';

import Link from 'next/link';
import { useTranslation } from '@/locales/i18n';
import { TOOL_CATALOG, ToolCatalogItem } from '@/data/toolsCatalog';

export default function ToolSeoSection({ tool }: { tool: ToolCatalogItem }) {
  const { lang } = useTranslation();

  const relatedTools = TOOL_CATALOG.filter((item) => item.slug !== tool.slug)
    .sort((a, b) => (a.tab === tool.tab ? -1 : b.tab === tool.tab ? 1 : 0))
    .slice(0, 6);

  const steps = lang === 'en' ? tool.stepsEn : tool.stepsBn;

  return (
    <section
      aria-label={lang === 'en' ? `${tool.labelEn} Guide & FAQs` : `${tool.labelBn} গাইড ও প্রশ্নোত্তর`}
      className="mt-8 space-y-6 border-t border-slate-800/80 pt-6 text-slate-300"
    >
      {/* Bilingual keyword subtitle for SEO/GEO */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono font-bold text-cyan-400 uppercase tracking-wider">
            {lang === 'en' ? `How to Use ${tool.labelEn}` : `${tool.labelBn} ব্যবহারের নিয়ম`}
          </h2>
          <span className="text-[11px] font-mono text-emerald-400">
            {lang === 'en' ? `বাংলা: ${tool.labelBn}` : `English: ${tool.labelEn}`}
          </span>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          {lang === 'en' ? tool.seoDescEn : tool.seoDescBn}
        </p>
        <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-200 pt-1">
          {steps.map((step, i) => (
            <li key={i} className="leading-relaxed">
              {step}
            </li>
          ))}
        </ol>
      </div>

      {/* Tool-Specific AEO FAQs */}
      {tool.faqs.length > 0 && (
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-mono font-bold text-cyan-400 uppercase tracking-wider">
            {lang === 'en' ? 'Frequently Asked Questions' : 'সচরাচর জিজ্ঞাসিত প্রশ্নোত্তর (FAQ)'}
          </h2>
          <div className="space-y-3">
            {tool.faqs.map((faq, idx) => (
              <div key={idx} className="border border-slate-800/80 bg-slate-950/60 rounded-lg p-3.5 space-y-1">
                <h3 className="text-xs font-mono font-bold text-white">
                  {lang === 'en' ? faq.qEn : faq.qBn}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed faq-answer">
                  {lang === 'en' ? faq.aEn : faq.aBn}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Related Free Tools Internal Link Mesh */}
      <div className="bg-slate-900/30 border border-slate-800 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
            {lang === 'en' ? 'More Free Client-Side Tools' : 'আরও ফ্রি অফলাইন টুলস'}
          </h2>
          <Link href="/tools" className="text-[11px] font-mono text-emerald-400 hover:text-cyan-300">
            {lang === 'en' ? `Browse All ${TOOL_CATALOG.length} Tools →` : `সব ${TOOL_CATALOG.length}টি টুল দেখুন →`}
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
          {relatedTools.map((rel) => (
            <Link
              key={rel.id}
              href={`/tools/${rel.slug}`}
              className="bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/40 rounded px-3 py-2 text-slate-300 hover:text-cyan-300 transition-colors truncate"
            >
              {lang === 'en' ? rel.labelEn : rel.labelBn}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

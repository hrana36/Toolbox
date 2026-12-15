import type { Metadata } from 'next';
import Link from 'next/link';
import { TOOL_CATALOG } from '@/data/toolsCatalog';
import Footer from '@/components/Footer';

const BASE_URL = 'https://ranatoolbox.com';

export const metadata: Metadata = {
  title: `All ${TOOL_CATALOG.length} Free Client-Side Tools — AI Speaking Partner, PDF Editor, ATS Checker & Security | সব ফ্রি টুলস`,
  description:
    `Complete directory of ${TOOL_CATALOG.length} free privacy-first browser tools in English & বাংলা: AI Speaking Partner, Online PDF Editor, ATS Resume Checker, Merge/Split PDF, Unicode↔Bijoy, BD Land Converter, 300x300 Job Photo Resizer, SSL/DNS/Ping & Calculators.`,
  keywords: [
    'free online toolbox directory',
    'ai english speaking partner free',
    'client side web utilities no upload',
    'bangladesh utility tools online',
    'ফ্রি অনলাইন টুলবক্স ডিরেক্টরি',
    'বাংলা পিডিএফ ও কনভার্টার টুলস'
  ],
  alternates: {
    canonical: '/tools',
    languages: {
      en: '/tools',
      bn: '/tools?lang=bn',
      'x-default': '/tools'
    }
  },
  openGraph: {
    title: `All ${TOOL_CATALOG.length} Free Client-Side Tools | Rana Toolbox`,
    description: 'Browse dedicated zero-upload browser tools for AI speaking practice, PDF editing, ATS scanning, Bangla text, Bangladesh land & job photos, and security diagnostics.',
    url: `${BASE_URL}/tools`,
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['bn_BD']
  }
};

export default function AllToolsDirectoryPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
          { '@type': 'ListItem', position: 2, name: 'All Tools', item: `${BASE_URL}/tools` }
        ]
      },
      {
        '@type': 'CollectionPage',
        '@id': `${BASE_URL}/tools#directory`,
        url: `${BASE_URL}/tools`,
        name: 'Complete Client-Side Toolbox Directory (English & বাংলা)',
        inLanguage: ['en', 'bn'],
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: TOOL_CATALOG.map((tool, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: `${tool.labelEn} (${tool.labelBn})`,
            url: `${BASE_URL}/tools/${tool.slug}`
          }))
        }
      }
    ]
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-extrabold font-mono text-white text-cyber-glow">
            FREE CLIENT-SIDE TOOLBOX DIRECTORY ({TOOL_CATALOG.length} TOOLS)
          </h1>
          <p className="text-xs md:text-sm font-mono text-slate-400 max-w-2xl mx-auto">
            Dedicated zero-upload browser utilities in English &amp; বাংলা — select any tool to launch immediately.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TOOL_CATALOG.map((tool) => (
            <Link
              key={tool.id}
              href={`/tools/${tool.slug}`}
              className="group rounded-xl border border-slate-800 bg-slate-900/40 hover:border-cyan-400/60 p-4 space-y-2 transition-all cyber-glow"
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-emerald-400">
                <span>{tool.tab.replace('_', ' ')}</span>
                <span className="text-cyan-400 group-hover:translate-x-0.5 transition-transform">Open →</span>
              </div>
              <h2 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                {tool.labelEn} · {tool.labelBn}
              </h2>
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {tool.seoDescEn}
              </p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}

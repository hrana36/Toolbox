'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/locales/i18n';

export default function TermsClient() {
  const { t, lang } = useTranslation();

  useEffect(() => {
    document.title = lang === 'en' ? 'Rana | Terms of Service' : 'রানা | টার্মস অফ সার্ভিস';
  }, [lang]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-6 md:py-10 flex flex-col justify-center">
        <div className="bg-slate-900/30 border border-slate-800 rounded-lg p-5 md:p-7 cyber-glow space-y-5 font-mono text-xs">
          <div className="border-b border-slate-800 pb-3 text-center">
            <h1 className="text-xl font-bold text-white uppercase text-cyber-glow">
              {lang === 'en' ? 'Terms of Service' : 'ব্যবহারের শর্তাবলি (Terms of Service)'}
            </h1>
            <p className="text-slate-400 mt-1">
              {lang === 'en' ? 'Effective Date: December 7, 2026' : 'কার্যকর তারিখ: ৭ ডিসেম্বর ২০২৬'}
            </p>
          </div>

          <div className="space-y-4 font-sans text-slate-300 text-sm">
            <section>
              <h2 className="text-xs font-bold font-mono text-cyan-400 mb-1.5 uppercase">
                {lang === 'en' ? '1. Acceptance of Terms' : '১. শর্তাবলি গ্রহণ'}
              </h2>
              <p className="leading-relaxed">
                {lang === 'en'
                  ? 'By accessing or using https://toolbox-ten-omega.vercel.app/ ("the Site"), including our free client-side Toolbox utilities, blog articles, labs, and Tomla AI assistant, you agree to be bound by these Terms of Service.'
                  : 'https://toolbox-ten-omega.vercel.app/ ওয়েবসাইট ও এর ফ্রি টুলবক্স, ব্লগ, ল্যাব এবং টমলা এআই অ্যাসিস্ট্যান্ট ব্যবহার করার মাধ্যমে আপনি এই শর্তাবলি মেনে নিচ্ছেন।'}
              </p>
            </section>

            <section>
              <h2 className="text-xs font-bold font-mono text-cyan-400 mb-1.5 uppercase">
                {lang === 'en' ? '2. Use of Free Utilities & Acceptable Use' : '২. ফ্রি টুলস ও সঠিক ব্যবহার'}
              </h2>
              <p className="leading-relaxed">
                {lang === 'en'
                  ? 'All client-side PDF, ATS Resume, text conversion, calculator, and diagnostic utilities are provided for lawful personal and professional use. You agree not to abuse API endpoints (such as /api/ping, /api/ssl-inspect, or /api/chat) with automated scraping, denial-of-service traffic, or unauthorized security scanning against third-party targets.'
                  : 'সব পিডিএফ, ATS রেজুমে, টেক্সট কনভার্টার, ক্যালকুলেটর ও ডায়াগনস্টিক টুল বৈধ ব্যক্তিগত ও পেশাগত কাজের জন্য প্রদান করা হয়েছে। কোনো API এন্ডপয়েন্টে অতিরিক্ত স্বয়ংক্রিয় রিকোয়েস্ট বা অনুমোদনহীন স্ক্যানিং করা যাবে না।'}
              </p>
            </section>

            <section>
              <h2 className="text-xs font-bold font-mono text-cyan-400 mb-1.5 uppercase">
                {lang === 'en' ? '3. Paid Services, Consulting & Refund Policy' : '৩. পেইড সার্ভিস ও রিফান্ড নীতি'}
              </h2>
              <p className="leading-relaxed">
                {lang === 'en'
                  ? 'For paid IT consulting, security audits, or digital tools/subscriptions, pricing and scope are clearly agreed prior to payment. Digital subscriptions may be cancelled at any time before the next billing cycle. Eligible refund requests within 7 days of purchase (where work or service has not been fully delivered) can be submitted to hrana36@gmail.com.'
                  : 'পেইড আইটি কনসালটেশন, সিকিউরিটি অডিট বা ডিজিটাল সার্ভিসের মূল্য ও শর্ত পেমেন্টের আগে নির্ধারণ করা হয়। সাবস্ক্রিপশন পরবর্তী বিলিং সাইকেলের আগে বাতিল করা যাবে এবং সেবা সম্পূর্ণ সরবরাহের আগে ৭ দিনের মধ্যে রিফান্ডের জন্য hrana36@gmail.com-এ যোগাযোগ করা যাবে।'}
              </p>
            </section>

            <section>
              <h2 className="text-xs font-bold font-mono text-cyan-400 mb-1.5 uppercase">
                {lang === 'en' ? '4. Disclaimer & Limitation of Liability' : '৪. দায়মুক্তি ও সীমাবদ্ধতা'}
              </h2>
              <p className="leading-relaxed">
                {lang === 'en'
                  ? 'All utilities, technical runbooks, and AI-generated outputs are provided "as is" without warranties of any kind. You are responsible for verifying critical outputs (such as converted documents, calculations, or security configurations) before production use.'
                  : 'এই সাইটের সব টুলস, গাইড এবং এআই উত্তর "as is" ভিত্তিতে প্রদান করা হয়। গুরুত্বপূর্ণ ডকুমেন্ট, হিসাব বা সিকিউরিটি কনফিগারেশন ব্যবহারের আগে যাচাই করে নেওয়ার দায়িত্ব ব্যবহারকারীর।'}
              </p>
            </section>

            <section>
              <h2 className="text-xs font-bold font-mono text-cyan-400 mb-1.5 uppercase">
                {lang === 'en' ? '5. Governing Law & Contact' : '৫. প্রযোজ্য আইন ও যোগাযোগ'}
              </h2>
              <p className="leading-relaxed">
                {lang === 'en'
                  ? 'These Terms are governed by the laws of Bangladesh. Questions regarding these Terms or billing can be sent to hrana36@gmail.com or via the '
                  : 'এই শর্তাবলি বাংলাদেশের প্রচলিত আইন অনুযায়ী পরিচালিত। যেকোনো প্রশ্ন বা বিলিং সংক্রান্ত বিষয়ে যোগাযোগ করুন hrana36@gmail.com অথবা '}
                <Link href="/contact" className="text-cyan-400 hover:underline">
                  {lang === 'en' ? 'Contact page' : 'যোগাযোগ পেজ'}
                </Link>
                .
              </p>
            </section>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-900 bg-slate-950/80 py-4 px-6 text-sm font-mono mt-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-slate-500">&copy; {new Date().getFullYear()} RANA. {t('footer.copyright')}</div>
          <div className="flex flex-wrap justify-center gap-5 text-xs">
            <Link href="/privacy-policy" className="text-slate-400 hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="text-cyan-400 hover:text-white">Terms</Link>
            <Link href="/contact" className="text-slate-400 hover:text-white">Contact</Link>
            <a href="https://www.linkedin.com/in/hrana36/" target="_blank" rel="me noopener noreferrer" className="text-slate-400 hover:text-white">LinkedIn</a>
            <a href="https://github.com/hrana36" target="_blank" rel="me noopener noreferrer" className="text-slate-400 hover:text-white">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

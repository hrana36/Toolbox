'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/locales/i18n';

export default function PrivacyClient() {
  const { t, lang } = useTranslation();

  useEffect(() => {
    document.title = lang === 'en' ? 'Rana | Privacy Policy' : 'রানা | প্রাইভেসি পলিসি';
  }, [lang]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-6 md:py-10 flex flex-col justify-center">
        <div className="bg-slate-900/30 border border-slate-800 rounded-lg p-5 md:p-7 cyber-glow space-y-5 font-mono text-xs">
          <div className="border-b border-slate-800 pb-3 text-center">
            <h1 className="text-xl font-bold text-white uppercase text-cyber-glow">
              {lang === 'en' ? 'Privacy Policy' : 'প্রাইভেসি পলিসি (গোপনীয়তা নীতি)'}
            </h1>
            <p className="text-slate-400 mt-1">
              {lang === 'en' ? 'Effective Date: December 7, 2026' : 'কার্যকর তারিখ: ৭ ডিসেম্বর ২০২৬'}
            </p>
          </div>

          <div className="space-y-4 font-sans text-slate-300 text-sm">
            <section>
              <h2 className="text-xs font-bold font-mono text-cyan-400 mb-1.5 uppercase">
                {lang === 'en' ? '1. Overview & Client-Side Architecture' : '১. সারসংক্ষেপ ও ক্লায়েন্ট-সাইড নিরাপত্তা'}
              </h2>
              <p className="leading-relaxed">
                {lang === 'en'
                  ? 'Rana Systems & Security Center ("we", "our", "the Site") operates https://toolbox-ten-omega.vercel.app/. All PDF utilities (Merge, Split, Reorder, JPG/Word to PDF), ATS Resume Checker scans, Unicode/Bijoy conversions, Photo Resizer, and calculator tools execute 100% locally in your browser memory. Your uploaded files never leave your device and are never stored on our servers.'
                  : 'রানা সিস্টেমস ও সিকিউরিটি সেন্টার (https://toolbox-ten-omega.vercel.app/)-এর সব পিডিএফ টুলস, ATS রেজুমে চেকার, ইউনিকোড-বিজয় কনভার্টার, ছবি রিসাইজার এবং ক্যালকুলেটর আপনার ব্রাউজারের ভেতরেই সম্পূর্ণ অফলাইনে কাজ করে। কোনো ফাইল বা ডকুমেন্ট আমাদের সার্ভারে আপলোড বা সংরক্ষণ করা হয় না।'}
              </p>
            </section>

            <section>
              <h2 className="text-xs font-bold font-mono text-cyan-400 mb-1.5 uppercase">
                {lang === 'en' ? '2. Information We Collect' : '২. আমরা যে তথ্য সংগ্রহ করি'}
              </h2>
              <ul className="list-disc list-inside space-y-1.5 leading-relaxed">
                <li>
                  {lang === 'en'
                    ? 'Contact & Inquiry Data: If you contact us via /contact or email (hrana36@gmail.com), we collect your name, email address, and message solely to respond to your inquiry.'
                    : 'যোগাযোগের তথ্য: আপনি /contact পেজ বা ইমেইলের (hrana36@gmail.com) মাধ্যমে যোগাযোগ করলে শুধু উত্তর দেওয়ার প্রয়োজনে আপনার নাম, ইমেইল ও বার্তা ব্যবহৃত হয়।'}
                </li>
                <li>
                  {lang === 'en'
                    ? 'AI Assistant (Tomla): Prompts typed into the Tomla chat widget are processed transiently to generate responses and are not sold to third parties.'
                    : 'টমলা এআই অ্যাসিস্ট্যান্ট: চ্যাট উইজেটে লেখা প্রশ্নগুলো শুধু উত্তর তৈরির জন্য প্রসেস করা হয় এবং কোনো তৃতীয় পক্ষের কাছে বিক্রি করা হয় না।'}
                </li>
                <li>
                  {lang === 'en'
                    ? 'Preferences & Analytics: We store your language preference (EN/BN) in localStorage and use privacy-focused Vercel Analytics to measure aggregate page traffic.'
                    : 'প্রেফারেন্স ও অ্যানালিটিক্স: আপনার ভাষার পছন্দ (EN/BN) ব্রাউজারের localStorage-এ সংরক্ষিত থাকে এবং সামগ্রিক ভিজিটর পরিসংখ্যান বুঝতে Vercel Analytics ব্যবহৃত হয়।'}
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xs font-bold font-mono text-cyan-400 mb-1.5 uppercase">
                {lang === 'en' ? '3. Advertising & Third-Party Cookies (Google AdSense)' : '৩. বিজ্ঞাপন ও থার্ড-পার্টি কুকি (Google AdSense)'}
              </h2>
              <p className="leading-relaxed">
                {lang === 'en'
                  ? 'We may partner with third-party advertising networks such as Google AdSense to display advertisements and keep core utilities free. Google and its partners use cookies (including the DoubleClick cookie) to serve ads based on your prior visits to this website or other websites. You may opt out of personalized advertising at any time by visiting Google Ads Settings (https://adssettings.google.com) or aboutads.info.'
                  : 'ফ্রি টুলস চালু রাখতে আমরা Google AdSense-এর মতো বিজ্ঞাপন নেটওয়ার্ক ব্যবহার করতে পারি। Google ও এর পার্টনাররা আপনার পূর্ববর্তী ভিজিটের ওপর ভিত্তি করে বিজ্ঞাপন দেখাতে কুকি ব্যবহার করতে পারে। আপনি যেকোনো সময় Google Ads Settings (https://adssettings.google.com) থেকে পার্সোনালাইজড বিজ্ঞাপন বন্ধ করতে পারেন।'}
              </p>
            </section>

            <section>
              <h2 className="text-xs font-bold font-mono text-cyan-400 mb-1.5 uppercase">
                {lang === 'en' ? '4. Payment Processing' : '৪. পেমেন্ট প্রসেসিং ও বিলিং'}
              </h2>
              <p className="leading-relaxed">
                {lang === 'en'
                  ? 'If you purchase consulting services or premium features, payments are handled securely by third-party payment processors (such as Paddle, Lemon Squeezy, Stripe, or SSLCommerz). We do not store raw credit/debit card numbers on our servers.'
                  : 'কোনো কনসালটেশন বা প্রিমিয়াম সেবা নিলে পেমেন্ট নিরাপদ থার্ড-পার্টি গেটওয়ে (যেমন Paddle, Lemon Squeezy, Stripe বা SSLCommerz)-এর মাধ্যমে সম্পন্ন হয়। আমরা কোনো কার্ডের তথ্য সার্ভারে সংরক্ষণ করি না।'}
              </p>
            </section>

            <section>
              <h2 className="text-xs font-bold font-mono text-cyan-400 mb-1.5 uppercase">
                {lang === 'en' ? '5. Your Rights & Contact' : '৫. আপনার অধিকার ও যোগাযোগ'}
              </h2>
              <p className="leading-relaxed">
                {lang === 'en'
                  ? 'You may request access to, correction of, or deletion of any personal inquiry data we hold. For privacy questions, contact Habibur Rahaman Rana at hrana36@gmail.com or via the '
                  : 'আপনার প্রদত্ত ব্যক্তিগত তথ্য সংশোধন বা মুছে ফেলার অনুরোধ করতে পারেন। প্রাইভেসি সংক্রান্ত যেকোনো প্রশ্নে যোগাযোগ করুন: hrana36@gmail.com অথবা '}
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
            <Link href="/privacy-policy" className="text-cyan-400 hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="text-slate-400 hover:text-white">Terms</Link>
            <Link href="/contact" className="text-slate-400 hover:text-white">Contact</Link>
            <a href="https://www.linkedin.com/in/hrana36/" target="_blank" rel="me noopener noreferrer" className="text-slate-400 hover:text-white">LinkedIn</a>
            <a href="https://github.com/hrana36" target="_blank" rel="me noopener noreferrer" className="text-slate-400 hover:text-white">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

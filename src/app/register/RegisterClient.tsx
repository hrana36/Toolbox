'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/locales/i18n';
import Footer from '@/components/Footer';

const TRACK_OPTIONS = [
  {
    value: 'Track 01: First-Job Readiness Bootcamp (4-Week Crash Course)',
    en: 'Track 01 · First-Job Readiness Bootcamp (4-Week Crash Course)',
    bn: 'ট্র্যাক ০১ · ফার্স্ট-জব রেডিনেস বুটক্যাম্প (৪-সপ্তাহের ক্র্যাশ কোর্স)'
  },
  {
    value: 'Track 02: L1/L2 IT Support & Cloud Ops (Hands-On Labs)',
    en: 'Track 02 · L1/L2 IT Support & Cloud Ops (Hands-On Labs)',
    bn: 'ট্র্যাক ০২ · L1/L2 আইটি সাপোর্ট ও ক্লাউড অপস (প্র্যাকটিক্যাল ল্যাব)'
  },
  {
    value: 'Track 03: Learn from Industry Experts (Mentorship & Mock Interviews)',
    en: 'Track 03 · Learn from Industry Experts (Mentorship & Mock Interviews)',
    bn: 'ট্র্যাক ০৩ · ইন্ডাস্ট্রি এক্সপার্ট মেন্টরশিপ ও মক ইন্টারভিউ'
  },
  {
    value: 'All-in-One Fresh Graduate Launchpad Bundle',
    en: 'All-in-One Fresh Graduate Career Launchpad Bundle',
    bn: 'অল-ইন-ওয়ান ফ্রেশ গ্র্যাজুয়েট ক্যারিয়ার লঞ্চপ্যাড বান্ডেল'
  }
];

export default function RegisterClient() {
  const { lang } = useTranslation();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState('Fresh Graduate');
  const [track, setTrack] = useState(TRACK_OPTIONS[0].value);
  const [batch, setBatch] = useState('Weekend (Fri–Sat)');
  const [goal, setGoal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedId, setConfirmedId] = useState<string | null>(null);
  const [savedSummary, setSavedSummary] = useState<{
    fullName: string;
    email: string;
    phone: string;
    status: string;
    track: string;
    batch: string;
    goal: string;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const payload = { fullName, email, phone, status, track, batch, goal };
      const res = await fetch('/api/register-student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setErrorMsg(data?.error || 'Registration failed. Please check your details.');
        return;
      }
      setConfirmedId(data.registrationId);
      setSavedSummary(payload);
    } catch {
      setErrorMsg(
        lang === 'en'
          ? 'Network error. Please try again or email hrana36@gmail.com.'
          : 'নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন অথবা hrana36@gmail.com-এ ইমেইল করুন।'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoHref = savedSummary
    ? `mailto:hrana36@gmail.com?subject=${encodeURIComponent(
        `[Seat Reservation ${confirmedId}] ${savedSummary.track} — ${savedSummary.fullName}`
      )}&body=${encodeURIComponent(
        `Registration ID: ${confirmedId}\nName: ${savedSummary.fullName}\nEmail: ${savedSummary.email}\nWhatsApp/Phone: ${savedSummary.phone}\nStatus: ${savedSummary.status}\nTrack: ${savedSummary.track}\nPreferred Batch: ${savedSummary.batch}\nGoal: ${savedSummary.goal || 'N/A'}`
      )}`
    : 'mailto:hrana36@gmail.com';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8 md:py-12">
        <div className="mb-6 space-y-2">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {lang === 'en'
              ? 'FRESH GRADUATE CAREER LAUNCHPAD · SEAT RESERVATION'
              : 'ফ্রেশ গ্র্যাজুয়েট ক্যারিয়ার লঞ্চপ্যাড · আসন সংরক্ষণ'}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            {lang === 'en'
              ? '🎓 Register for Classes & Crash Courses'
              : '🎓 লাইভ ক্লাস ও ক্র্যাশ কোর্সে রেজিস্ট্রেশন করুন'}
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            {lang === 'en'
              ? 'Reserve your seat to prepare for your 1st industry role with hands-on labs, ATS CV & LinkedIn guidance, interview prep, and mentorship from industry experts.'
              : 'আপনার প্রথম চাকরির প্রস্তুতির জন্য আসন সংরক্ষণ করুন—প্র্যাকটিক্যাল ল্যাব, ATS সিভি ও লিংকডইন গাইডলাইন, ইন্টারভিউ প্রস্তুতি এবং ইন্ডাস্ট্রি এক্সপার্টদের মেন্টরশিপ।'}
          </p>
        </div>

        {confirmedId && savedSummary ? (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 p-6 space-y-4 cyber-glow">
            <div className="flex items-center gap-2 text-emerald-400 font-mono text-sm font-bold uppercase">
              <span>✓</span>
              <span>
                {lang === 'en'
                  ? `Seat Request Received · ID: ${confirmedId}`
                  : `আপনার আবেদন গৃহীত হয়েছে · আইডি: ${confirmedId}`}
              </span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              {lang === 'en'
                ? `Thank you, ${savedSummary.fullName}! Your seat request for "${savedSummary.track}" (${savedSummary.batch}) has been recorded. We will contact you on ${savedSummary.phone} / ${savedSummary.email} with batch schedule & joining details.`
                : `ধন্যবাদ, ${savedSummary.fullName}! "${savedSummary.track}" (${savedSummary.batch}) এর জন্য আপনার আবেদন সংরক্ষণ করা হয়েছে। শীঘ্রই ${savedSummary.phone} / ${savedSummary.email}-এ ব্যাচের সময়সূচি জানানো হবে।`}
            </p>
            <div className="flex flex-wrap gap-3 pt-2 font-mono text-xs">
              <a
                href={mailtoHref}
                className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-colors"
              >
                {lang === 'en' ? 'Send Copy via Email App ↗' : 'ইমেইলে কনফার্মেশন পাঠান ↗'}
              </a>
              <Link
                href="/toolbox"
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-cyan-300 transition-colors"
              >
                {lang === 'en' ? '← Back to Cyber Deck' : '← সাইবার ডেকে ফিরুন'}
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 md:p-7 space-y-4 shadow-[0_0_25px_rgba(6,182,212,0.06)]"
          >
            {errorMsg && (
              <div className="text-xs font-mono text-red-300 bg-red-950/40 border border-red-500/40 rounded px-3 py-2">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  {lang === 'en' ? 'Full Name *' : 'পূর্ণ নাম *'}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={lang === 'en' ? 'e.g. MD Tanvir Ahmed' : 'যেমন: মো. তানভীর আহমেদ'}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-400 rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  {lang === 'en' ? 'Email Address *' : 'ইমেইল ঠিকানা *'}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-400 rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  {lang === 'en' ? 'Phone / WhatsApp Number *' : 'ফোন / হোয়াটসঅ্যাপ নম্বর *'}
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-400 rounded-lg px-3.5 py-2.5 text-sm text-white outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  {lang === 'en' ? 'Current Status' : 'বর্তমান অবস্থান'}
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-400 rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                >
                  <option value="Fresh Graduate">
                    {lang === 'en' ? 'Fresh Graduate' : 'ফ্রেশ গ্র্যাজুয়েট'}
                  </option>
                  <option value="Final Year Student">
                    {lang === 'en' ? 'Final Year Student' : 'শেষ বর্ষের শিক্ষার্থী'}
                  </option>
                  <option value="University Student">
                    {lang === 'en' ? 'University Student' : 'বিশ্ববিদ্যালয়ের শিক্ষার্থী'}
                  </option>
                  <option value="Career Switcher">
                    {lang === 'en' ? 'Career Switcher / Job Seeker' : 'ক্যারিয়ার সুইচার / চাকরিপ্রার্থী'}
                  </option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  {lang === 'en' ? 'Select Course / Track *' : 'কোর্স / ট্র্যাক নির্বাচন করুন *'}
                </label>
                <select
                  value={track}
                  onChange={(e) => setTrack(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-400 rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                >
                  {TRACK_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {lang === 'en' ? opt.en : opt.bn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1.5">
                  {lang === 'en' ? 'Preferred Batch Schedule' : 'পছন্দের ব্যাচ সময়'}
                </label>
                <select
                  value={batch}
                  onChange={(e) => setBatch(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-400 rounded-lg px-3.5 py-2.5 text-sm text-white outline-none"
                >
                  <option value="Weekend (Fri–Sat)">
                    {lang === 'en' ? 'Weekend (Fri–Sat)' : 'সাপ্তাহিক ছুটি (শুক্র–শনি)'}
                  </option>
                  <option value="Evening (Sun–Thu)">
                    {lang === 'en' ? 'Evening (Sun–Thu)' : 'সন্ধ্যাকালীন (রবি–বৃহঃ)'}
                  </option>
                  <option value="Flexible">
                    {lang === 'en' ? 'Flexible / Any Available' : 'যেকোনো সুবিধাজনক সময়'}
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">
                {lang === 'en'
                  ? 'Target Role / What Do You Want to Learn?'
                  : 'লক্ষ্য ও কী শিখতে চান? (ঐচ্ছিক)'}
              </label>
              <textarea
                rows={3}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder={
                  lang === 'en'
                    ? 'e.g. Targeting L1 IT Support / Cloud Admin role, need help with CV, interviews, and practical labs...'
                    : 'যেমন: প্রথম আইটি বা কর্পোরেট চাকরির জন্য সিভি, ইন্টারভিউ ও প্র্যাকটিক্যাল স্কিল শিখতে চাই...'
                }
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-400 rounded-lg px-3.5 py-2.5 text-sm text-white outline-none resize-none"
              />
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] font-mono text-slate-400">
                {lang === 'en'
                  ? 'Limited seats per batch for hands-on expert mentorship.'
                  : 'মানসম্মত মেন্টরশিপের জন্য প্রতিটি ব্যাচে আসন সংখ্যা সীমিত।'}
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider transition-all shadow-[0_0_16px_rgba(16,185,129,0.35)]"
              >
                {submitting
                  ? (lang === 'en' ? 'Submitting...' : 'জমা হচ্ছে...')
                  : (lang === 'en' ? 'Complete Registration →' : 'রেজিস্ট্রেশন সম্পন্ন করুন →')}
              </button>
            </div>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}

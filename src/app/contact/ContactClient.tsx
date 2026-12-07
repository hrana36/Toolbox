'use client';

import { useState, useEffect, FormEvent } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/locales/i18n';
import { portfolioData } from '@/data/portfolio';

export default function Contact() {
  const { t, lang } = useTranslation();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: 'Job Opportunity / Full-Time Role',
    message: ''
  });

  useEffect(() => {
    document.title = t('contact.tab_title');
  }, [lang, t]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`[Portfolio] ${formData.category} — ${formData.name}`);
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\nTopic: ${formData.category}\n\n${formData.message}`
    );
    window.location.href = `mailto:${portfolioData.contact.email}?subject=${subject}&body=${body}`;
    setSubmitted(true);
    setFormData({
      name: '',
      email: '',
      category: 'Job Opportunity / Full-Time Role',
      message: ''
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">

      {/* Body */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6 md:py-10 flex flex-col justify-center">
        <div className="mb-6">
          <h1 className="text-2xl font-bold font-mono tracking-wider border-b border-slate-900 pb-2 mb-3 text-white uppercase text-cyber-glow">
            {t('contact.title')}
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            {t('contact.description')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {/* Contact Form */}
          <div className="md:col-span-2 bg-slate-900/40 border border-slate-800 rounded-lg p-5 md:p-6 cyber-glow">
            {submitted ? (
              <div className="space-y-4">
                <div className="bg-emerald-950/40 border border-emerald-900 text-emerald-400 p-4 rounded text-sm font-mono">
                  [OK] {t('contact.form_success')}
                </div>
                <button
                  onClick={() => setSubmitted(false)}
                  className="text-xs font-mono text-cyan-400 hover:text-cyan-300 underline underline-offset-4"
                >
                  {lang === 'en' ? 'Send another message' : 'আরেকটি বার্তা পাঠান'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 uppercase mb-1.5">{t('contact.form_name')}</label>
                    <input
                      type="text"
                      required
                      placeholder="Habibur Rahaman Rana"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 focus:border-cyan-500 rounded p-2.5 text-slate-200 placeholder-slate-600 outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 uppercase mb-1.5">{t('contact.form_email')}</label>
                    <input
                      type="email"
                      required
                      placeholder="you@company.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-slate-950/70 border border-slate-800 focus:border-cyan-500 rounded p-2.5 text-slate-200 placeholder-slate-600 outline-none transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-400 uppercase mb-1.5">{t('contact.form_subject')}</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-slate-950/70 border border-slate-800 focus:border-cyan-500 rounded p-2.5 text-slate-200 outline-none transition-colors"
                  >
                    <option value="Job Opportunity / Full-Time Role">{t('contact.option_job')}</option>
                    <option value="IT Operations & Systems Administration">{t('contact.option_ops')}</option>
                    <option value="Cybersecurity & Infrastructure Audit">{t('contact.option_audit')}</option>
                    <option value="Cloud & Microsoft 365 / Entra ID Consulting">{t('contact.option_cloud')}</option>
                    <option value="Freelance / Contract Engagement">{t('contact.option_contract')}</option>
                    <option value="General Inquiry">{t('contact.option_general')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 uppercase mb-1.5">{t('contact.form_message')}</label>
                  <textarea
                    rows={4}
                    required
                    placeholder={lang === 'en' ? 'Share details about the role, project scope, or inquiry...' : 'আপনার প্রজেক্ট বা বিষয় সম্পর্কে বিস্তারিত লিখুন...'}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full bg-slate-950/70 border border-slate-800 focus:border-cyan-500 rounded p-2.5 text-slate-200 placeholder-slate-600 outline-none transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-cyan-600 hover:bg-cyan-700 text-white p-3 rounded font-bold tracking-widest uppercase border border-cyan-500/30 transition-colors cyber-glow"
                >
                  {t('contact.form_submit')}
                </button>
              </form>
            )}
          </div>

          {/* Direct Contact Card */}
          <aside className="bg-slate-900/40 border border-slate-800 rounded-lg p-5 cyber-glow space-y-4 font-mono text-xs">
            <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-wider border-b border-slate-800 pb-2">
              {t('contact.direct_title')}
            </h2>
            <div className="space-y-3">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">{t('contact.email_label')}</span>
                <a href={`mailto:${portfolioData.contact.email}`} className="text-slate-200 hover:text-cyan-400 transition-colors break-all">
                  {portfolioData.contact.email}
                </a>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">{t('contact.linkedin_label')}</span>
                <a href={portfolioData.contact.linkedin} target="_blank" rel="noopener noreferrer" className="text-slate-200 hover:text-cyan-400 transition-colors">
                  linkedin.com/in/hrana36 &#8599;
                </a>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">{t('contact.github_label')}</span>
                <a href={portfolioData.contact.github} target="_blank" rel="noopener noreferrer" className="text-slate-200 hover:text-cyan-400 transition-colors">
                  github.com/hrana36 &#8599;
                </a>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Location</span>
                <span className="text-slate-300">{portfolioData.about.location}</span>
              </div>
              <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                <span className="text-slate-500 block text-[10px] uppercase">
                  {lang === 'en' ? 'Support, Billing & Legal' : 'সাপোর্ট, বিলিং ও আইনি তথ্য'}
                </span>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {lang === 'en'
                    ? 'Business Operator: Habibur Rahaman Rana. Typical response time: 24–48 hours for support, billing, or consulting inquiries.'
                    : 'পরিচালনায়: হাবিবুর রহমান রানা। সাপোর্ট, বিলিং বা কনসালটেশনের জন্য সাধারণত ২৪–৪৮ ঘণ্টার মধ্যে উত্তর দেওয়া হয়।'}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-4 px-6 text-sm font-mono mt-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-slate-500">&copy; {new Date().getFullYear()} RANA. {t('footer.copyright')}</div>
          <div className="flex flex-wrap justify-center gap-5 text-xs">
            <Link href="/privacy-policy" className="text-slate-400 hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="text-slate-400 hover:text-white">Terms</Link>
            <Link href="/contact" className="text-cyan-400 hover:text-white">Contact</Link>
            <a href="https://www.linkedin.com/in/hrana36/" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white">LinkedIn</a>
            <a href="https://github.com/hrana36" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white">GitHub</a>
            <a href="https://drive.google.com/drive/folders/1B5yzng9PwpBvF2d7s9lpbXqcVRZ3gGPn?usp=sharing" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white">{t('footer.download_cv')}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

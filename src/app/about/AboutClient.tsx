'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/locales/i18n';
import { portfolioData } from '@/data/portfolio';

export default function About() {
  const { t, lang, toggleLang } = useTranslation();

  useEffect(() => {
    document.title = t('about.tab_title');
  }, [lang, t]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">

      {/* Body */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-4 md:py-6 flex flex-col justify-center">
        <h1 className="text-2xl font-bold font-mono tracking-wider border-b border-slate-900 pb-2 mb-4 text-white uppercase text-cyber-glow">
          {t('about.title')}
        </h1>

        <div className="space-y-4 leading-relaxed text-slate-300 text-sm">
          {/* Profile Section */}
          <section className="bg-slate-900/40 border border-slate-800 rounded-lg p-4 md:p-5 cyber-glow">
            <h2 className="text-lg font-bold font-mono text-cyan-400 mb-3 uppercase tracking-wider">{t('about.section_profile')}</h2>
            <p className="text-slate-400">
              {t('about.profile_desc')}{' '}
              <a
                href="#verified-credentials"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('verified-credentials')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-cyan-400 hover:text-cyan-300 underline decoration-cyan-500/40 underline-offset-4 transition-colors"
              >
                {t('about.profile_certs_link')}
              </a>{' '}
              {t('about.profile_desc_end')}
            </p>
          </section>

          {/* Mission Section */}
          <section className="bg-slate-900/40 border border-slate-800 rounded-lg p-4 md:p-5 cyber-glow">
            <h2 className="text-lg font-bold font-mono text-emerald-400 mb-3 uppercase tracking-wider">{t('about.section_mission')}</h2>
            <p className="text-slate-400">{t('about.mission_desc')}</p>
          </section>

          {/* Experience Section */}
          <section className="bg-slate-900/40 border border-slate-800 rounded-lg p-4 md:p-5 cyber-glow">
            <h2 className="text-lg font-bold font-mono text-cyan-400 mb-4 uppercase tracking-wider">{t('about.section_experience')}</h2>
            <div className="space-y-5">
              {portfolioData.experience.map((exp, idx) => (
                <div key={idx} className="border-l-2 border-cyan-500/40 pl-4 space-y-1.5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                    <h3 className="font-mono font-bold text-white text-sm">
                      {exp.role} —{' '}
                      {exp.companyUrl ? (
                        <a
                          href={exp.companyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-400 hover:text-cyan-300 underline decoration-cyan-500/40 underline-offset-4 transition-colors"
                        >
                          {exp.company} &#8599;
                        </a>
                      ) : (
                        <span className="text-cyan-400">{exp.company}</span>
                      )}
                    </h3>
                    <span className="font-mono text-[11px] text-slate-500">{exp.period}</span>
                  </div>
                  <div className="font-mono text-[11px] text-slate-500">{exp.location}</div>
                  <ul className="list-disc list-inside text-xs text-slate-400 space-y-1 pt-1">
                    {exp.achievements.map((ach, i) => (
                      <li key={i}>{ach}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Certifications Section */}
          <section id="verified-credentials" className="scroll-mt-20 bg-slate-900/40 border border-slate-800 rounded-lg p-4 md:p-5 cyber-glow">
            <h2 className="text-lg font-bold font-mono text-emerald-400 mb-4 uppercase tracking-wider">{t('about.section_credentials')}</h2>
            <div className="space-y-2.5">
              {portfolioData.educationAndCertifications.certifications.map((cert, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-800/60 pb-2.5 last:border-b-0 last:pb-0">
                  <div>
                    {cert.url ? (
                      <a
                        href={cert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-mono text-slate-200 hover:text-cyan-400 underline decoration-slate-700 hover:decoration-cyan-500/50 underline-offset-4 transition-colors inline-block"
                      >
                        {cert.name} &#8599;
                      </a>
                    ) : (
                      <span className="text-xs font-mono text-slate-200 block">{cert.name}</span>
                    )}
                    {cert.credentialId && (
                      <span className="text-[10px] font-mono text-slate-500 block mt-0.5">ID: {cert.credentialId}</span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-cyan-400 shrink-0">{cert.date}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Education Section */}
          <section className="bg-slate-900/40 border border-slate-800 rounded-lg p-4 md:p-5 cyber-glow">
            <h2 className="text-lg font-bold font-mono text-cyan-400 mb-4 uppercase tracking-wider">{t('about.section_education')}</h2>
            <div className="space-y-3">
              {portfolioData.educationAndCertifications.education.map((edu, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 border-b border-slate-800/60 pb-2 last:border-b-0 last:pb-0">
                  <div>
                    <div className="text-xs font-mono font-bold text-slate-200">{edu.degree}</div>
                    {edu.institutionUrl ? (
                      <a
                        href={edu.institutionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-cyan-400 hover:text-cyan-300 underline decoration-cyan-500/40 underline-offset-4 transition-colors inline-block"
                      >
                        {edu.institution} &#8599;
                      </a>
                    ) : (
                      <div className="text-[11px] text-slate-400">{edu.institution}</div>
                    )}
                  </div>
                  <div className="sm:text-right shrink-0">
                    <div className="text-[11px] font-mono text-cyan-400">{edu.year}</div>
                    {edu.location && (
                      <div className="text-[11px] text-slate-400">{edu.location}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Action Link */}
          <div className="text-center pt-2">
            <Link 
              href="/contact" 
              className="bg-cyan-600 hover:bg-cyan-700 text-white font-mono text-xs px-6 py-3 rounded border border-cyan-500/30 transition-colors tracking-widest uppercase inline-block cyber-glow"
            >
              {lang === 'en' ? 'Hire Me' : 'যোগাযোগ করুন'}
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-4 px-6 text-sm font-mono mt-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-slate-500">&copy; {new Date().getFullYear()} RANA. {t('footer.copyright')}</div>
          <div className="flex space-x-6 text-xs">
            <a href="https://www.linkedin.com/in/hrana36/" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white">LinkedIn</a>
            <a href="https://github.com/hrana36" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white">GitHub</a>
            <a href="https://drive.google.com/drive/folders/1B5yzng9PwpBvF2d7s9lpbXqcVRZ3gGPn?usp=sharing" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white">{t('footer.download_cv')}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

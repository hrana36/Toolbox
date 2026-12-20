'use client';

import React, { useState } from 'react';
import { useTranslation } from '@/locales/i18n';

type Severity = 'high' | 'medium' | 'low' | 'pass';

type Finding = {
  severity: Severity;
  titleEn: string;
  titleBn: string;
  detailEn: string;
  detailBn: string;
};

type ExtractedUrl = {
  url: string;
  host: string;
  flags: string[];
};

type AnalysisReport = {
  score: number;
  verdict: 'safe' | 'suspicious' | 'phishing';
  fromDomain: string | null;
  replyToDomain: string | null;
  returnPathDomain: string | null;
  spf: 'pass' | 'fail' | 'softfail' | 'none';
  dkim: 'pass' | 'fail' | 'none';
  dmarc: 'pass' | 'fail' | 'none';
  urls: ExtractedUrl[];
  findings: Finding[];
};

const SAMPLE_PHISHING = `From: "Microsoft 365 Security Team" <alert@security-m365-verify.xyz>
Reply-To: support@gmail-recovery-desk.top
Return-Path: <bounce@mailer-unknown.tk>
Subject: URGENT: Your Microsoft 365 Account Will Be Suspended in 24 Hours!
Authentication-Results: spf=fail (sender IP is 45.133.1.92) smtp.mailfrom=mailer-unknown.tk; dkim=fail; dmarc=fail

Dear User,
We detected an unusual sign-in attempt on your account. Your mailbox and OneDrive access will be permanently suspended unless you verify your password immediately within 24 hours.

Verify now: https://xn--mcrosoft-login-09a.xyz/auth/verify?session=98212
Backup link: http://185.220.101.44/m365/signin.html
Attachment: Security_Alert_Form.html`;

const SAMPLE_SAFE = `From: "GitHub" <noreply@github.com>
Reply-To: noreply@github.com
Return-Path: <noreply@github.com>
Subject: [GitHub] A new deployment succeeded for hrana36/Toolbox
Authentication-Results: spf=pass; dkim=pass; dmarc=pass

Hi hrana36,
Your latest commit to master was deployed successfully. You can inspect the build details in your dashboard:
https://github.com/hrana36/Toolbox/deployments`;

const SHORTENER_HOSTS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'rb.gy',
  'cutt.ly',
  'is.gd',
  'goo.gl',
  'ow.ly',
  'shorturl.at'
]);

const RISKY_TLDS = ['.tk', '.ml', '.ga', '.cf', '.gq', '.xyz', '.top', '.click', '.work', '.buzz'];

const BRAND_IMPERSONATIONS: Array<{ brand: string; officialDomains: string[] }> = [
  { brand: 'microsoft', officialDomains: ['microsoft.com', 'office.com', 'live.com', 'outlook.com'] },
  { brand: 'google', officialDomains: ['google.com', 'gmail.com', 'accounts.google.com'] },
  { brand: 'paypal', officialDomains: ['paypal.com'] },
  { brand: 'amazon', officialDomains: ['amazon.com', 'amazon.co.uk'] },
  { brand: 'apple', officialDomains: ['apple.com', 'icloud.com'] },
  { brand: 'bkash', officialDomains: ['bkash.com'] },
  { brand: 'nagad', officialDomains: ['nagad.com.bd'] },
  { brand: 'brac bank', officialDomains: ['bracbank.com'] },
  { brand: 'dutch-bangla', officialDomains: ['dutchbanglabank.com'] },
  { brand: 'dhl', officialDomains: ['dhl.com'] }
];

function extractHeaderDomain(raw: string, headerName: string): string | null {
  const regex = new RegExp(`^${headerName}:\\s*(.+)$`, 'im');
  const match = raw.match(regex);
  if (!match) return null;
  const emailMatch = match[1].match(/[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  return emailMatch ? emailMatch[1].toLowerCase() : null;
}

function extractHeaderLine(raw: string, headerName: string): string {
  const regex = new RegExp(`^${headerName}:\\s*(.+)$`, 'im');
  const match = raw.match(regex);
  return match ? match[1].trim() : '';
}

function domainMatchesOfficial(domain: string, officialList: string[]): boolean {
  return officialList.some((off) => domain === off || domain.endsWith(`.${off}`));
}

function analyzeEmailPhishing(rawInput: string): AnalysisReport {
  const raw = rawInput.trim();
  const lower = raw.toLowerCase();
  const findings: Finding[] = [];
  let riskScore = 0;

  const fromLine = extractHeaderLine(raw, 'From');
  const fromDomain = extractHeaderDomain(raw, 'From');
  const replyToDomain = extractHeaderDomain(raw, 'Reply-To');
  const returnPathDomain = extractHeaderDomain(raw, 'Return-Path');

  // 1. Authentication headers (SPF / DKIM / DMARC)
  let spf: AnalysisReport['spf'] = 'none';
  if (/spf=pass/i.test(raw)) spf = 'pass';
  else if (/spf=softfail/i.test(raw)) spf = 'softfail';
  else if (/spf=(fail|permerror|temperror)/i.test(raw)) spf = 'fail';

  let dkim: AnalysisReport['dkim'] = 'none';
  if (/dkim=pass/i.test(raw)) dkim = 'pass';
  else if (/dkim=(fail|permerror)/i.test(raw)) dkim = 'fail';

  let dmarc: AnalysisReport['dmarc'] = 'none';
  if (/dmarc=pass/i.test(raw)) dmarc = 'pass';
  else if (/dmarc=(fail|permerror)/i.test(raw)) dmarc = 'fail';

  if (spf === 'fail' || spf === 'softfail') {
    riskScore += spf === 'fail' ? 24 : 14;
    findings.push({
      severity: 'high',
      titleEn: `SPF Authentication ${spf.toUpperCase()}`,
      titleBn: `SPF যাচাইকরণ ব্যর্থ (${spf.toUpperCase()})`,
      detailEn: 'The sending mail server IP is not authorized by the domain’s SPF record—strong indicator of spoofing.',
      detailBn: 'প্রেরকের সার্ভার ডোমেইনের অনুমোদিত SPF তালিকায় নেই—এটি স্পুফিংয়ের স্পষ্ট লক্ষণ।'
    });
  }
  if (dkim === 'fail') {
    riskScore += 20;
    findings.push({
      severity: 'high',
      titleEn: 'DKIM Signature Failed',
      titleBn: 'DKIM ডিজিটাল স্বাক্ষর ব্যর্থ',
      detailEn: 'The cryptographic email signature did not verify, meaning the message may have been forged or altered.',
      detailBn: 'ইমেইলের ক্রিপ্টোগ্রাফিক স্বাক্ষর মেলেনি; বার্তাটি জাল বা পরিবর্তিত হতে পারে।'
    });
  }
  if (dmarc === 'fail') {
    riskScore += 22;
    findings.push({
      severity: 'high',
      titleEn: 'DMARC Policy Failed',
      titleBn: 'DMARC পলিসি ব্যর্থ',
      detailEn: 'Sender alignment failed DMARC checks against the From domain.',
      detailBn: 'প্রেরকের ডোমেইন DMARC সুরক্ষা পরীক্ষায় উত্তীর্ণ হয়নি।'
    });
  }
  if (spf === 'pass' && dkim === 'pass' && dmarc === 'pass') {
    findings.push({
      severity: 'pass',
      titleEn: 'SPF, DKIM & DMARC All Passed',
      titleBn: 'SPF, DKIM ও DMARC সবগুলো পাস করেছে',
      detailEn: 'Email authentication headers confirm the message legitimately originated from the stated domain.',
      detailBn: 'অথেনটিকেশন হেডার নিশ্চিত করে ইমেইলটি আসল ডোমেইন থেকেই এসেছে।'
    });
  }

  // 2. Spoofing & Mismatches
  if (fromDomain && replyToDomain && fromDomain !== replyToDomain) {
    riskScore += 22;
    findings.push({
      severity: 'high',
      titleEn: `From (${fromDomain}) ≠ Reply-To (${replyToDomain})`,
      titleBn: `প্রেরক (${fromDomain}) ও Reply-To (${replyToDomain}) ভিন্ন`,
      detailEn: 'Replies are secretly routed to a different domain than the displayed sender—a classic phishing tactic.',
      detailBn: 'রিপ্লাই দিলে তা আসল ডোমেইনের বদলে ভিন্ন ঠিকানায় চলে যাবে—এটি প্রচলিত ফিশিং কৌশল।'
    });
  }

  if (fromDomain && returnPathDomain && fromDomain !== returnPathDomain && !returnPathDomain.endsWith(fromDomain)) {
    riskScore += 10;
    findings.push({
      severity: 'medium',
      titleEn: `Return-Path Mismatch (${returnPathDomain})`,
      titleBn: `Return-Path ডোমেইন অমিল (${returnPathDomain})`,
      detailEn: 'The envelope bounce address differs from the visible From domain.',
      detailBn: 'ইমেইলের মূল বাউন্স ডোমেইন প্রদর্শিত ডোমেইনের সাথে মিলছে না।'
    });
  }

  // Brand impersonation check
  if (fromLine && fromDomain) {
    const fromLower = fromLine.toLowerCase();
    for (const entry of BRAND_IMPERSONATIONS) {
      if (fromLower.includes(entry.brand) && !domainMatchesOfficial(fromDomain, entry.officialDomains)) {
        riskScore += 25;
        findings.push({
          severity: 'high',
          titleEn: `Possible "${entry.brand.toUpperCase()}" Brand Impersonation`,
          titleBn: `সম্ভাব্য "${entry.brand.toUpperCase()}" ব্র্যান্ড নকল`,
          detailEn: `Display name mentions "${entry.brand}", but actual domain is "${fromDomain}".`,
          detailBn: `নামে "${entry.brand}" ব্যবহার হলেও আসল ডোমেইন হলো "${fromDomain}"।`
        });
        break;
      }
    }
  }

  // 3. URL & Link Analysis
  const urlMatches = raw.match(/https?:\/\/[^\s<>"')]+/gi) || [];
  const uniqueUrls = Array.from(new Set(urlMatches)).slice(0, 20);
  const urls: ExtractedUrl[] = [];

  for (const u of uniqueUrls) {
    const flags: string[] = [];
    let host = '';
    try {
      const parsed = new URL(u);
      host = parsed.hostname.toLowerCase();
    } catch {
      host = 'malformed';
      flags.push('Malformed URL');
      riskScore += 10;
    }

    if (host.includes('xn--')) {
      flags.push('Punycode / Lookalike Domain');
      riskScore += 24;
    }
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
      flags.push('Raw IP Address URL');
      riskScore += 25;
    }
    if (SHORTENER_HOSTS.has(host)) {
      flags.push('URL Shortener');
      riskScore += 12;
    }
    if (RISKY_TLDS.some((tld) => host.endsWith(tld))) {
      flags.push('High-Abuse TLD');
      riskScore += 12;
    }
    if (u.startsWith('http://')) {
      flags.push('Unencrypted HTTP');
      riskScore += 8;
    }
    if (/\/(login|signin|verify|webscr|password|update|auth|billing)/i.test(u)) {
      flags.push('Credential-Harvest Path');
      riskScore += 8;
    }

    urls.push({ url: u, host, flags });
  }

  const flaggedUrls = urls.filter((u) => u.flags.length > 0);
  if (flaggedUrls.length > 0) {
    findings.push({
      severity: 'high',
      titleEn: `${flaggedUrls.length} Suspicious Link(s) Detected`,
      titleBn: `${flaggedUrls.length}টি সন্দেহজনক লিংক পাওয়া গেছে`,
      detailEn: flaggedUrls.map((u) => `${u.host} (${u.flags.join(', ')})`).join(' · '),
      detailBn: flaggedUrls.map((u) => `${u.host} (${u.flags.join(', ')})`).join(' · ')
    });
  }

  // HTML anchor text vs href domain mismatch
  const anchorRegex = /<a[^>]+href=["'](https?:\/\/[^"']+)["'][^>]*>(.*?)<\/a>/gi;
  let anchorMatch: RegExpExecArray | null;
  while ((anchorMatch = anchorRegex.exec(raw)) !== null) {
    const hrefUrl = anchorMatch[1];
    const anchorText = anchorMatch[2].replace(/<[^>]+>/g, '').trim();
    if (/^https?:\/\//i.test(anchorText)) {
      try {
        const hrefHost = new URL(hrefUrl).hostname.toLowerCase();
        const textHost = new URL(anchorText).hostname.toLowerCase();
        if (hrefHost !== textHost) {
          riskScore += 25;
          findings.push({
            severity: 'high',
            titleEn: `Hidden Link Redirect (${textHost} → ${hrefHost})`,
            titleBn: `গোপন লিংক পরিবর্তন (${textHost} → ${hrefHost})`,
            detailEn: 'The visible link text points to a different domain than the actual destination URL.',
            detailBn: 'দেখানো লিংকের ডোমেইন ও আসল গন্তব্য লিংক আলাদা।'
          });
        }
      } catch {
        // ignore malformed anchor text
      }
    }
  }

  // 4. Urgency / Credential Lure Phrases
  const lurePatterns = [
    /\b(account\s+(will\s+be\s+)?suspended|permanently\s+suspended|verify\s+(your\s+)?(account|password|identity)|within\s+24\s+hours|urgent\s+action|unusual\s+sign[- ]in|reset\s+your\s+password|confirm\s+your\s+otp|wire\s+transfer|gift\s+card|won\s+a\s+prize|claim\s+now)\b/gi
  ];
  const matchedPhrases = new Set<string>();
  for (const pat of lurePatterns) {
    const m = lower.match(pat);
    if (m) m.forEach((p) => matchedPhrases.add(p));
  }
  if (matchedPhrases.size > 0) {
    riskScore += Math.min(24, matchedPhrases.size * 8);
    findings.push({
      severity: 'medium',
      titleEn: 'Urgent / Social-Engineering Language',
      titleBn: 'ভয় বা তাড়াহুড়ো তৈরি করা ভাষা',
      detailEn: `Detected pressure/credential phrases: ${Array.from(matchedPhrases).slice(0, 4).join(', ')}`,
      detailBn: `সন্দেহজনক শব্দগুচ্ছ পাওয়া গেছে: ${Array.from(matchedPhrases).slice(0, 4).join(', ')}`
    });
  }

  // 5. Risky Attachment Extensions
  const riskyExtMatch = raw.match(/\b[\w.-]+\.(html|htm|iso|img|exe|bat|cmd|ps1|vbs|js|hta|lnk|scr|zip|rar)\b/gi);
  if (riskyExtMatch && riskyExtMatch.length > 0) {
    const uniqueFiles = Array.from(new Set(riskyExtMatch)).slice(0, 4);
    riskScore += 18;
    findings.push({
      severity: 'high',
      titleEn: 'High-Risk Attachment / File Reference',
      titleBn: 'ঝুঁকিপূর্ণ ফাইল বা অ্যাটাচমেন্ট',
      detailEn: `Detected potentially dangerous file type(s): ${uniqueFiles.join(', ')}`,
      detailBn: `ক্ষতিকর হতে পারে এমন ফাইল: ${uniqueFiles.join(', ')}`
    });
  }

  if (findings.length === 0) {
    findings.push({
      severity: 'low',
      titleEn: 'No Obvious Phishing Signals Found',
      titleBn: 'স্পষ্ট কোনো ফিশিং লক্ষণ পাওয়া যায়নি',
      detailEn: 'No spoofed links, failed auth headers, or urgency lures were detected. For full checks, paste raw email headers ("Show original").',
      detailBn: 'কোনো সন্দেহজনক লিংক বা জাল হেডার পাওয়া যায়নি। সম্পূর্ণ পরীক্ষার জন্য ইমেইলের মূল হেডার ("Show original") পেস্ট করুন।'
    });
  }

  const finalScore = Math.max(0, Math.min(100, riskScore));
  const verdict: AnalysisReport['verdict'] =
    finalScore >= 60 ? 'phishing' : finalScore >= 25 ? 'suspicious' : 'safe';

  return {
    score: finalScore,
    verdict,
    fromDomain,
    replyToDomain,
    returnPathDomain,
    spf,
    dkim,
    dmarc,
    urls,
    findings
  };
}

export default function PhishingDetector() {
  const { lang } = useTranslation();
  const [rawEmail, setRawEmail] = useState('');
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [copiedReport, setCopiedReport] = useState(false);

  const handleAnalyze = (textOverride?: string) => {
    const input = (textOverride ?? rawEmail).trim();
    if (!input) return;
    setReport(analyzeEmailPhishing(input));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    setRawEmail(content.slice(0, 120000));
    setReport(analyzeEmailPhishing(content.slice(0, 120000)));
  };

  const handleCopySummary = async () => {
    if (!report || typeof navigator === 'undefined' || !navigator.clipboard) return;
    const text = `Phishing Risk Score: ${report.score}/100 (${report.verdict.toUpperCase()}) | SPF: ${report.spf} | DKIM: ${report.dkim} | DMARC: ${report.dmarc} — Checked locally on https://ranatoolbox.com/tools/phishing-email-detector`;
    await navigator.clipboard.writeText(text);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  return (
    <div className="space-y-5 animate-[fadeIn_0.3s_ease-out]">
      {/* Privacy & Quick Sample Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/80 border border-slate-800 rounded-lg p-3">
        <div className="text-xs font-mono text-emerald-400">
          🛡️{' '}
          {lang === 'en'
            ? '100% Browser-Only Analysis — Emails & headers are never uploaded.'
            : '১০০% ব্রাউজারেই পরীক্ষা হয় — আপনার ইমেইল কখনোই সার্ভারে পাঠানো হয় না।'}
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => {
              setRawEmail(SAMPLE_PHISHING);
              handleAnalyze(SAMPLE_PHISHING);
            }}
            className="px-2.5 py-1 rounded bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-300 transition-colors"
          >
            {lang === 'en' ? 'Load Phishing Sample' : 'ফিশিং উদাহরণ দেখুন'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRawEmail(SAMPLE_SAFE);
              handleAnalyze(SAMPLE_SAFE);
            }}
            className="px-2.5 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 transition-colors"
          >
            {lang === 'en' ? 'Load Safe Sample' : 'নিরাপদ উদাহরণ'}
          </button>
        </div>
      </div>

      {/* Input Area */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-mono text-slate-400 uppercase">
            {lang === 'en'
              ? 'PASTE EMAIL HEADERS / BODY OR UPLOAD .EML FILE'
              : 'ইমেইলের মূল হেডার / লেখা পেস্ট করুন অথবা .EML ফাইল আপলোড করুন'}
          </label>
          <label className="cursor-pointer text-[11px] font-mono px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 transition-colors">
            <span>{lang === 'en' ? '📂 Upload .eml / .txt' : '📂 .eml / .txt আপলোড'}</span>
            <input type="file" accept=".eml,.txt,.msg" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        <textarea
          rows={8}
          value={rawEmail}
          onChange={(e) => setRawEmail(e.target.value)}
          placeholder={
            lang === 'en'
              ? 'Paste raw email source ("Show original" in Gmail / "View message source" in Outlook) or suspicious email text + links...'
              : 'Gmail-এর "Show original" বা সন্দেহজনক ইমেইলের লেখা ও লিংক এখানে পেস্ট করুন...'
          }
          className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-400/60 rounded-lg p-3 text-xs text-slate-100 placeholder-slate-600 font-mono outline-none"
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!rawEmail.trim()}
            onClick={() => handleAnalyze()}
            className="flex-1 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-lg transition-colors"
          >
            {lang === 'en' ? 'Analyze Email for Phishing →' : 'ফিশিং ঝুঁকি পরীক্ষা করুন →'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRawEmail('');
              setReport(null);
            }}
            className="px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-mono text-xs transition-colors"
          >
            {lang === 'en' ? 'Clear' : 'মুছুন'}
          </button>
        </div>
      </div>

      {/* Analysis Report */}
      {report && (
        <div className="space-y-4 border border-slate-800 bg-slate-950/70 rounded-xl p-4 md:p-5">
          {/* Top Verdict Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                {lang === 'en' ? 'PHISHING RISK VERDICT' : 'ফিশিং ঝুঁকি ফলাফল'}
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`text-2xl font-extrabold font-mono ${
                    report.verdict === 'phishing'
                      ? 'text-rose-400'
                      : report.verdict === 'suspicious'
                        ? 'text-amber-300'
                        : 'text-emerald-400'
                  }`}
                >
                  {report.score}/100
                </span>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold uppercase border ${
                    report.verdict === 'phishing'
                      ? 'bg-rose-500/20 border-rose-400/50 text-rose-300'
                      : report.verdict === 'suspicious'
                        ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                        : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                  }`}
                >
                  {report.verdict === 'phishing'
                    ? (lang === 'en' ? 'HIGH RISK · LIKELY PHISHING' : 'উচ্চ ঝুঁকি · সম্ভাব্য ফিশিং')
                    : report.verdict === 'suspicious'
                      ? (lang === 'en' ? 'SUSPICIOUS · VERIFY CAREFULLY' : 'সন্দেহজনক · সতর্ক থাকুন')
                      : (lang === 'en' ? 'LOW RISK · LOOKS SAFE' : 'কম ঝুঁকি · নিরাপদ মনে হচ্ছে')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopySummary}
              className="px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-cyan-300 font-mono text-xs transition-colors shrink-0"
            >
              {copiedReport
                ? (lang === 'en' ? '✓ Report Copied' : '✓ রিপোর্ট কপি হয়েছে')
                : (lang === 'en' ? '📋 Copy Report' : '📋 রিপোর্ট কপি করুন')}
            </button>
          </div>

          {/* Auth & Domain Telemetry Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 font-mono text-[11px]">
            <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5">
              <div className="text-slate-500 text-[10px]">FROM DOMAIN</div>
              <div className="text-slate-200 truncate mt-0.5">{report.fromDomain || 'N/A'}</div>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5">
              <div className="text-slate-500 text-[10px]">REPLY-TO</div>
              <div className="text-slate-200 truncate mt-0.5">{report.replyToDomain || 'Same / None'}</div>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5">
              <div className="text-slate-500 text-[10px]">SPF</div>
              <div
                className={`uppercase font-bold mt-0.5 ${
                  report.spf === 'pass'
                    ? 'text-emerald-400'
                    : report.spf === 'none'
                      ? 'text-slate-400'
                      : 'text-rose-400'
                }`}
              >
                {report.spf}
              </div>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5">
              <div className="text-slate-500 text-[10px]">DKIM</div>
              <div
                className={`uppercase font-bold mt-0.5 ${
                  report.dkim === 'pass'
                    ? 'text-emerald-400'
                    : report.dkim === 'none'
                      ? 'text-slate-400'
                      : 'text-rose-400'
                }`}
              >
                {report.dkim}
              </div>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5">
              <div className="text-slate-500 text-[10px]">DMARC</div>
              <div
                className={`uppercase font-bold mt-0.5 ${
                  report.dmarc === 'pass'
                    ? 'text-emerald-400'
                    : report.dmarc === 'none'
                      ? 'text-slate-400'
                      : 'text-rose-400'
                }`}
              >
                {report.dmarc}
              </div>
            </div>
          </div>

          {/* Findings */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase text-slate-400">
              {lang === 'en' ? 'Detailed Security Findings' : 'বিস্তারিত নিরাপত্তা বিশ্লেষণ'}
            </div>
            {report.findings.map((f, idx) => (
              <div
                key={idx}
                className={`rounded-lg border p-3 text-xs space-y-1 ${
                  f.severity === 'high'
                    ? 'bg-rose-950/25 border-rose-500/40 text-rose-200'
                    : f.severity === 'medium'
                      ? 'bg-amber-950/25 border-amber-500/40 text-amber-200'
                      : f.severity === 'pass'
                        ? 'bg-emerald-950/25 border-emerald-500/40 text-emerald-200'
                        : 'bg-slate-900/70 border-slate-800 text-slate-300'
                }`}
              >
                <div className="font-mono font-bold">
                  [{f.severity.toUpperCase()}] {lang === 'en' ? f.titleEn : f.titleBn}
                </div>
                <p className="text-slate-300/90 leading-relaxed">
                  {lang === 'en' ? f.detailEn : f.detailBn}
                </p>
              </div>
            ))}
          </div>

          {/* Extracted URLs */}
          {report.urls.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-mono uppercase text-slate-400">
                {lang === 'en'
                  ? `Extracted URLs (${report.urls.length})`
                  : `ইমেইলে পাওয়া লিংকসমূহ (${report.urls.length})`}
              </div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {report.urls.map((u, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/80 border border-slate-800 rounded px-3 py-2 font-mono text-[11px]"
                  >
                    <span className="text-slate-300 break-all">{u.url}</span>
                    {u.flags.length > 0 ? (
                      <span className="shrink-0 text-rose-300 bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 rounded">
                        ⚠ {u.flags.join(' · ')}
                      </span>
                    ) : (
                      <span className="shrink-0 text-emerald-400">✓ No URL flags</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

'use client';

import { useState, useRef, useEffect, FormEvent, KeyboardEvent } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from '@/locales/i18n';
import { portfolioData } from '@/data/portfolio';

type ChatMessage = {
  id: number;
  sender: 'bot' | 'user';
  text: string;
  time: string;
  isMono?: boolean;
  meta?: string;
};

type ChipMode = 'default' | 'career' | 'interview' | 'news';

type SuggestionChip = {
  id: string;
  label: string;
  labelBn: string;
  prompt?: string;
  promptBn?: string;
  nextMode?: ChipMode;
};

const CHIP_SETS: Record<ChipMode, SuggestionChip[]> = {
  default: [
    {
      id: 'it-news',
      label: 'Latest IT News',
      labelBn: 'সর্বশেষ আইটি নিউজ',
      prompt:
        "Give me today's top IT, cybersecurity, cloud, and AI infrastructure news with brief, practical takeaways.",
      promptBn:
        'আজকের শীর্ষ আইটি, সাইবার সিকিউরিটি, ক্লাউড এবং এআই ইনফ্রাস্ট্রাকচারের খবর ও সংক্ষিপ্ত ব্যবহারিক বিশ্লেষণ দিন।',
      nextMode: 'news'
    },
    {
      id: 'resume-prep',
      label: 'IT Job & Resume Prep',
      labelBn: 'আইটি চাকরি ও সিভি প্রস্তুতি',
      prompt:
        'Help me prepare for an IT role—ask for my target position and experience level, then help tailor my resume bullet points, key skills, and certification roadmap.',
      promptBn:
        'আইটি চাকরির প্রস্তুতিতে সাহায্য করুন—আমার কাঙ্ক্ষিত পদ ও অভিজ্ঞতার স্তর জেনে নিন, এরপর সিভির বুলেট পয়েন্ট, মূল দক্ষতা ও সার্টিফিকেশন রোডম্যাপ সাজাতে সাহায্য করুন।',
      nextMode: 'career'
    },
    {
      id: 'outage-lab',
      label: 'Live Outage Lab',
      labelBn: 'লাইভ আউটেজ ল্যাব',
      prompt:
        'Simulate a real-world production IT outage scenario and guide me step-by-step as I diagnose and resolve it.',
      promptBn:
        'একটি বাস্তব প্রোডাকশন আইটি আউটেজ সিনারিও সিমুলেট করুন এবং ধাপে ধাপে সমস্যাটি নির্ণয় ও সমাধানে আমাকে গাইড করুন।',
      nextMode: 'interview'
    }
  ],
  career: [
    {
      id: 'l1-interview',
      label: 'L1 Interview Prep',
      labelBn: 'L1 ইন্টারভিউ প্রস্তুতি',
      prompt:
        'Start an L1 IT Support mock interview. Ask me one realistic troubleshooting question at a time covering networking basics, Windows/Linux, Active Directory, and ticketing, and evaluate my answer before moving to the next.',
      promptBn:
        'একটি L1 আইটি সাপোর্ট মক ইন্টারভিউ শুরু করুন। নেটওয়ার্কিং বেসিকস, Windows/Linux, Active Directory ও টিকিটিং বিষয়ে একসাথে একটি করে বাস্তবসম্মত ট্রাবলশুটিং প্রশ্ন করুন এবং পরের প্রশ্নে যাওয়ার আগে আমার উত্তর মূল্যায়ন করুন।',
      nextMode: 'interview'
    },
    {
      id: 'l2-interview',
      label: 'L2 SysAdmin Prep',
      labelBn: 'L2 SysAdmin প্রস্তুতি',
      prompt:
        'Start an L2 System & Network Administrator mock interview. Ask me one scenario-based question at a time on DNS/DHCP, VLANs, Group Policy, Linux permissions/services, and log analysis.',
      promptBn:
        'একটি L2 সিস্টেম ও নেটওয়ার্ক অ্যাডমিনিস্ট্রেটর মক ইন্টারভিউ শুরু করুন। DNS/DHCP, VLAN, Group Policy, Linux পারমিশন/সার্ভিস ও লগ বিশ্লেষণ নিয়ে একসাথে একটি করে সিনারিও-ভিত্তিক প্রশ্ন করুন।',
      nextMode: 'interview'
    },
    {
      id: 'l3-interview',
      label: 'L3 Deep Dive',
      labelBn: 'L3 ডিপ ডাইভ',
      prompt:
        'Give me an L3 Senior Engineer / Architect scenario-based interview question focused on root cause analysis, high availability, security hardening, or cloud/network infrastructure.',
      promptBn:
        'রুট কজ অ্যানালাইসিস, হাই অ্যাভেইলেবিলিটি, সিকিউরিটি হার্ডেনিং বা ক্লাউড/নেটওয়ার্ক ইনফ্রাস্ট্রাকচার নিয়ে একটি L3 সিনিয়র ইঞ্জিনিয়ার / আর্কিটেক্ট লেভেলের সিনারিও-ভিত্তিক ইন্টারভিউ প্রশ্ন দিন।',
      nextMode: 'interview'
    },
    {
      id: 'main-menu-career',
      label: 'Main Menu',
      labelBn: 'মূল মেনু',
      nextMode: 'default'
    }
  ],
  interview: [
    {
      id: 'next-question',
      label: 'Next Question',
      labelBn: 'পরবর্তী প্রশ্ন',
      prompt: 'Give me the next interview question.',
      promptBn: 'আমাকে পরবর্তী ইন্টারভিউ প্রশ্নটি দিন।'
    },
    {
      id: 'give-hint',
      label: 'Give Me a Hint',
      labelBn: 'হিন্ট দিন',
      prompt: 'Give me a small hint without revealing the full answer.',
      promptBn: 'পুরো উত্তর না বলে আমাকে একটি ছোট হিন্ট দিন।'
    },
    {
      id: 'explain-answer',
      label: 'Explain Answer',
      labelBn: 'উত্তর বুঝিয়ে দিন',
      prompt: 'Explain the ideal answer and real-world best practices for this question.',
      promptBn: 'এই প্রশ্নের আদর্শ উত্তর এবং বাস্তব কর্মক্ষেত্রের সেরা পদ্ধতিগুলো বুঝিয়ে দিন।'
    },
    {
      id: 'harder-level',
      label: 'Harder Level',
      labelBn: 'কঠিন লেভেল',
      prompt: 'Increase the difficulty to the next tier.',
      promptBn: 'প্রশ্নের কঠিনতার মাত্রা পরের ধাপে বাড়িয়ে দিন।'
    },
    {
      id: 'main-menu-interview',
      label: 'Main Menu',
      labelBn: 'মূল মেনু',
      nextMode: 'default'
    }
  ],
  news: [
    {
      id: 'cve-alerts',
      label: 'Cybersecurity Alerts',
      labelBn: 'সাইবার সতর্কতা',
      prompt: 'Show the latest critical CVEs, vulnerabilities, and cybersecurity news.',
      promptBn: 'সর্বশেষ গুরুত্বপূর্ণ CVE, ভালনারেবিলিটি এবং সাইবার সিকিউরিটি সতর্কতার খবর দেখান।'
    },
    {
      id: 'cloud-devops',
      label: 'Cloud & DevOps',
      labelBn: 'ক্লাউড ও DevOps',
      prompt: 'What are the latest updates in AWS, Azure, Kubernetes, and DevOps?',
      promptBn: 'AWS, Azure, Kubernetes এবং DevOps-এর সর্বশেষ আপডেটগুলো কী কী?'
    },
    {
      id: 'ai-infra',
      label: 'AI & Infra',
      labelBn: 'এআই ও ইনফ্রা',
      prompt: 'What are the biggest new developments in AI tools and IT infrastructure?',
      promptBn: 'এআই টুলস ও আইটি ইনফ্রাস্ট্রাকচারে সাম্প্রতিক সবচেয়ে বড় নতুন উন্নয়নগুলো কী?'
    },
    {
      id: 'main-menu-news',
      label: 'Main Menu',
      labelBn: 'মূল মেনু',
      nextMode: 'default'
    }
  ]
};

type AvailableModel = {
  provider: string;
  model: string;
  label: string;
  contextLimit: number;
  tokenPct: number | null;
};

const PROVIDER_NAMES: Record<string, string> = {
  nvidia: 'Nvidia',
  groq: 'Groq',
  openrouter: 'OpenRouter',
  deepseek: 'DeepSeek',
  kimi: 'Kimi',
  zai: 'Z.ai',
  gemini: 'Gemini',
  openai: 'OpenAI',
  anthropic: 'Anthropic'
};

const TOOL_ROUTES: Record<string, { label: string; path: string }> = {
  qr: { label: 'QR Generator', path: '/tools/qr-code-generator' },
  json: { label: 'JSON Formatter', path: '/tools/json-formatter-validator' },
  color: { label: 'Color Picker', path: '/tools/color-picker-converter' },
  diff: { label: 'Diff Checker', path: '/tools/text-diff-checker' },
  lorem: { label: 'Lorem Ipsum Generator', path: '/tools/lorem-ipsum-generator' },
  base64: { label: 'Base64 Encoder', path: '/tools/base64-encoder-decoder' },
  unicode: { label: 'Unicode Converter', path: '/tools/unicode-to-bijoy-converter' },
  gpa: { label: 'GPA Calculator', path: '/tools/gpa-cgpa-calculator' },
  emi: { label: 'EMI Calculator', path: '/tools/emi-loan-calculator' },
  percentage: { label: 'Percentage Calculator', path: '/tools/percentage-calculator' },
  land: { label: 'Land Unit Converter', path: '/tools/bangladesh-land-unit-converter' },
  calculator: { label: 'Scientific Calculator', path: '/tools/scientific-calculator' },
  age: { label: 'Age Calculator', path: '/tools/age-calculator-bd-jobs' },
  speaking: { label: 'AI Speaking Partner', path: '/tools/speaking-partner' },
  speak: { label: 'AI Speaking Partner', path: '/tools/speaking-partner' },
  english: { label: 'AI Speaking Partner', path: '/tools/speaking-partner' },
  register: { label: 'Fresh Graduate Classes', path: '/register' },
  course: { label: 'Fresh Graduate Classes', path: '/register' },
  youtube: { label: 'YouTube Thumbnail Grabber', path: '/tools/youtube-thumbnail-grabber' },
  videodl: { label: 'Video Downloader', path: '/tools/video-downloader' },
  wordcount: { label: 'Word Counter', path: '/tools/word-character-counter' },
  textcase: { label: 'Text Case Converter', path: '/tools/text-case-converter' },
  resize: { label: 'Image Resizer', path: '/tools/bd-job-photo-resizer' },
  ats: { label: 'ATS Resume Checker', path: '/tools/ats-resume-checker' },
  wordtopdf: { label: 'Word to PDF', path: '/tools/word-to-pdf-converter' },
  jpgtopdf: { label: 'JPG to PDF', path: '/tools/jpg-to-pdf-converter' },
  pdfeditor: { label: 'Online PDF Editor', path: '/tools/online-pdf-editor' },
  editor: { label: 'Online PDF Editor', path: '/tools/online-pdf-editor' },
  mergepdf: { label: 'PDF Merge', path: '/tools/merge-pdf' },
  splitpdf: { label: 'PDF Splitter', path: '/tools/split-pdf' },
  organize: { label: 'PDF Organizer', path: '/tools/organize-pdf-pages' },
  ping: { label: 'Ping Monitor', path: '/tools/ping-latency-monitor' },
  ip: { label: 'IP Lookup', path: '/tools/ip-address-lookup' },
  dns: { label: 'DNS Diagnostics', path: '/tools/dns-lookup-diagnostics' },
  password: { label: 'Password Generator', path: '/tools/strong-password-generator' },
  ssl: { label: 'SSL/TLS Inspector', path: '/tools/ssl-certificate-inspector' },
  phishing: { label: 'Phishing Email Detector', path: '/tools/phishing-email-detector' }
};

function getNeofetchOutput(): string {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  let os = 'Unknown OS';
  if (ua.includes('Windows NT 10')) os = 'Windows 10/11 x86_64';
  else if (ua.includes('Windows NT')) os = 'Windows x86_64';
  else if (ua.includes('Mac OS X')) os = 'macOS';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';
  else if (ua.includes('Linux')) os = 'Linux x86_64';

  let browser = 'Unknown';
  if (ua.includes('Edg/')) browser = 'Microsoft Edge';
  else if (ua.includes('Chrome/')) browser = 'Google Chrome';
  else if (ua.includes('Firefox/')) browser = 'Mozilla Firefox';
  else if (ua.includes('Safari/') && !ua.includes('Chrome')) browser = 'Safari';

  const resolution = typeof screen !== 'undefined' ? `${screen.width}x${screen.height}` : 'N/A';
  const cores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency} cores` : 'N/A';
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown';
  const uptimeSec = typeof performance !== 'undefined' ? Math.floor(performance.now() / 1000) : 0;

  return [
    'guest@rana-ops',
    '--------------',
    `OS: ${os}`,
    `Browser: ${browser}`,
    `Resolution: ${resolution}`,
    `CPU: ${cores}`,
    `Timezone: ${tz}`,
    `Session: ${uptimeSec}s`
  ].join('\n');
}

function getBotReply(query: string, lang: string): { text: string; isMono?: boolean } {
  const cmd = query.trim().toLowerCase();

  if (cmd === 'help') {
    return {
      isMono: true,
      text: [
        '[PORTFOLIO COMMANDS]',
        'about, skills, experience, certifications, education, contact, neofetch, clear',
        '',
        '[TOOLBOX LAUNCHERS]',
        'pdfeditor, ping, ip, dns, ssl, password, hash, ats, mergepdf, splitpdf, emi, calculator, json, qr, base64, unicode'
      ].join('\n')
    };
  }

  if (cmd === 'about') {
    return { text: portfolioData.about.description };
  }

  if (cmd === 'skills') {
    return {
      isMono: true,
      text: portfolioData.technicalSkills.categories
        .map((c) => `[${c.title}]\n${c.skills.join(', ')}`)
        .join('\n\n')
    };
  }

  if (cmd === 'experience') {
    return {
      isMono: true,
      text: portfolioData.experience
        .map((e) => `${e.role} — ${e.company} (${e.period})\n${e.location}`)
        .join('\n\n')
    };
  }

  if (cmd === 'certifications') {
    return {
      isMono: true,
      text: portfolioData.educationAndCertifications.certifications
        .map((c) => `✔ ${c.name} (${c.date})`)
        .join('\n')
    };
  }

  if (cmd === 'education') {
    return {
      isMono: true,
      text: portfolioData.educationAndCertifications.education
        .map((e) => `${e.degree}\n${e.institution} (${e.year})`)
        .join('\n\n')
    };
  }

  if (cmd === 'contact') {
    return {
      isMono: true,
      text: [
        `Email:    ${portfolioData.contact.email}`,
        `LinkedIn: ${portfolioData.contact.linkedin}`,
        `GitHub:   ${portfolioData.contact.github}`
      ].join('\n')
    };
  }

  if (cmd === 'neofetch') {
    return { isMono: true, text: getNeofetchOutput() };
  }

  // Cyber Deck suggestion chip fallbacks (used when AI API is offline or rate-limited)
  if (/(top it, cybersecurity, cloud, and ai infrastructure news|শীর্ষ আইটি, সাইবার সিকিউরিটি, ক্লাউড এবং এআই)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? [
              'Here are key IT & infrastructure focus areas to watch:',
              '1. Identity & Zero Trust: Phishing-resistant MFA (FIDO2/passkeys) and conditional access hardening are top priorities across Microsoft 365 & Entra ID.',
              '2. Cloud & Kubernetes: FinOps cost optimization, managed Kubernetes security posture (CSPM), and automated drift detection.',
              '3. AI Infrastructure: Local/hybrid inference routing, GPU cluster observability, and strict API rate-limiting/guardrails.',
              '',
              'Use the chips below for Cybersecurity Alerts, Cloud & DevOps, or AI & Infra.'
            ].join('\n')
          : [
              'আজকের গুরুত্বপূর্ণ আইটি ও ইনফ্রাস্ট্রাকচার আপডেট:',
              '১. আইডেন্টিটি ও জিরো ট্রাস্ট: Microsoft 365 ও Entra ID-তে FIDO2/পাসকি ও কন্ডিশনাল অ্যাক্সেস এখন সর্বোচ্চ অগ্রাধিকার পাচ্ছে।',
              '২. ক্লাউড ও Kubernetes: ক্লাউড খরচ কমানো (FinOps), কন্টেইনার সিকিউরিটি ও অটোমেটেড কনফিগারেশন মনিটরিং।',
              '৩. এআই ইনফ্রাস্ট্রাকচার: হাইব্রিড এআই রাউটিং, API রেট-লিমিটিং ও ডেটা প্রাইভেসি গার্ডরেইল।',
              '',
              'বিস্তারিত জানতে নিচের চিপগুলো ব্যবহার করুন।'
            ].join('\n')
    };
  }

  if (/(critical cves, vulnerabilities, and cybersecurity|গুরুত্বপূর্ণ cve, ভালনারেবিলিটি)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? [
              'Cybersecurity Priority Checklist:',
              '• Patch internet-facing VPNs, firewalls, and edge appliances immediately upon vendor advisories.',
              '• Monitor CISA KEV (Known Exploited Vulnerabilities) for active zero-day exploitation.',
              '• Enforce least-privilege RBAC, disable legacy auth (SMTP/IMAP basic auth), and audit privileged Entra ID / AD roles weekly.'
            ].join('\n')
          : [
              'সাইবার সিকিউরিটি অগ্রাধিকার তালিকা:',
              '• ইন্টারনেট-ফেসিং VPN, ফায়ারওয়াল ও এজ ডিভাইস দ্রুত প্যাচ করুন।',
              '• সক্রিয় জিরো-ডে হামলার জন্য CISA KEV তালিকা নিয়মিত পর্যবেক্ষণ করুন।',
              '• Least-Privilege RBAC চালু রাখুন এবং পুরোনো বেসিক অথেনটিকেশন বন্ধ করুন।'
            ].join('\n')
    };
  }

  if (/(aws, azure, kubernetes, and devops|aws, azure, kubernetes এবং devops)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? [
              'Cloud & DevOps Key Trends:',
              '• Azure & AWS: Greater adoption of Infrastructure-as-Code (Terraform/Bicep) with policy-as-code guardrails.',
              '• Kubernetes: Gateway API replacing legacy Ingress controllers and wider use of eBPF-based networking/observability (Cilium).',
              '• CI/CD: OIDC keyless authentication from GitHub Actions to cloud providers instead of static secrets.'
            ].join('\n')
          : [
              'ক্লাউড ও DevOps-এর মূল ধারা:',
              '• Azure ও AWS: Terraform/Bicep দিয়ে Infrastructure-as-Code এবং অটোমেটেড পলিসি যাচাই।',
              '• Kubernetes: পুরোনো Ingress-এর বদলে Gateway API এবং eBPF ভিত্তিক মনিটরিং (Cilium)।',
              '• CI/CD: স্ট্যাটিক সিক্রেট কী-এর বদলে GitHub Actions থেকে OIDC কী-লেস অথেনটিকেশন।'
            ].join('\n')
    };
  }

  if (/(ai tools and it infrastructure|এআই টুলস ও আইটি ইনফ্রাস্ট্রাকচারে)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? [
              'AI & Infrastructure Highlights:',
              '• Multi-provider AI gateways with automatic fallback, latency routing, and token budget tracking.',
              '• Automated incident triage (AIOps) correlating logs, alerts, and recent deployments.',
              '• Strict PII redaction and local/client-side processing for sensitive enterprise data.'
            ].join('\n')
          : [
              'এআই ও ইনফ্রাস্ট্রাকচারের উল্লেখযোগ্য দিক:',
              '• অটোমেটিক ফলব্যাক ও টোকেন বাজেট ট্র্যাকিংসহ মাল্টি-প্রোভাইডার এআই গেটওয়ে।',
              '• লগ ও অ্যালার্ট বিশ্লেষণ করে দ্রুত সমস্যা শনাক্ত করার জন্য AIOps অটোমেশন।',
              '• সংবেদনশীল তথ্যের নিরাপত্তায় PII রিডাকশন এবং লোকাল/ক্লায়েন্ট-সাইড প্রসেসিং।'
            ].join('\n')
    };
  }

  if (/(prepare for an it role|আইটি চাকরির প্রস্তুতিতে সাহায্য করুন)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'Let’s get you ready! What target IT role are you aiming for (e.g., L1 Helpdesk, SysAdmin, Cloud Engineer, Security Analyst), and how many years of experience do you have? You can also select L1, L2, or L3 below to jump straight into a mock interview.'
          : 'চলুন প্রস্তুতি শুরু করি! আপনি কোন আইটি পদের জন্য প্রস্তুতি নিচ্ছেন (যেমন: L1 সাপোর্ট, SysAdmin, ক্লাউড ইঞ্জিনিয়ার, সিকিউরিটি অ্যানালিস্ট) এবং আপনার কত বছরের অভিজ্ঞতা আছে? চাইলে নিচের L1, L2 বা L3 চিপে ক্লিক করে সরাসরি মক ইন্টারভিউ শুরু করতে পারেন।'
    };
  }

  if (/(l1 it support mock interview|l1 আইটি সাপোর্ট মক ইন্টারভিউ)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'L1 Interview — Question 1:\nA remote user says they can connect to Wi-Fi and ping 8.8.8.8, but cannot open any websites by name (e.g., google.com) or reach internal company shares. Walk me through your step-by-step troubleshooting.'
          : 'L1 ইন্টারভিউ — প্রশ্ন ১:\nএকজন রিমোট ইউজার Wi-Fi-তে কানেক্ট করতে পারছেন এবং 8.8.8.8 পিং করতে পারছেন, কিন্তু কোনো ওয়েবসাইট (যেমন google.com) বা কোম্পানির ইন্টারনাল শেয়ার খুলতে পারছেন না। আপনি ধাপে ধাপে কীভাবে সমস্যাটি সমাধান করবেন?'
    };
  }

  if (/(l2 system & network administrator|l2 সিস্টেম ও নেটওয়ার্ক অ্যাডমিনিস্ট্রেটর)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'L2 SysAdmin — Question 1:\nUsers in one VLAN suddenly receive 169.254.x.x (APIPA) addresses after a switch port change, while other VLANs work normally. What are the most likely causes and which commands/logs do you check first?'
          : 'L2 SysAdmin — প্রশ্ন ১:\nসুইচ পোর্ট পরিবর্তনের পর একটি নির্দিষ্ট VLAN-এর ইউজাররা হঠাৎ 169.254.x.x (APIPA) আইপি পাচ্ছে, অথচ অন্য VLAN ঠিকমতো কাজ করছে। এর সম্ভাব্য কারণ কী এবং প্রথমে কোন কমান্ড বা লগ চেক করবেন?'
    };
  }

  if (/(l3 senior engineer|l3 সিনিয়র ইঞ্জিনিয়ার)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'L3 Deep Dive — Scenario:\nDuring peak traffic, a multi-region web app experiences intermittent 502 Bad Gateway errors and elevated DB connection wait times, even though CPU is below 40%. How do you isolate the root cause across DNS, load balancer, app pool, and database?'
          : 'L3 ডিপ ডাইভ — সিনারিও:\nপিক আওয়ারে একটি মাল্টি-রিজিওন ওয়েব অ্যাপে CPU ৪০%-এর নিচে থাকা সত্ত্বেও মাঝে মাঝে 502 Bad Gateway এবং ডেটাবেস কানেকশন ওয়েট টাইম বেড়ে যাচ্ছে। DNS, লোড ব্যালেন্সার, অ্যাপ পুল ও ডেটাবেস জুড়ে কীভাবে রুট কজ বের করবেন?'
    };
  }

  if (/(production it outage scenario|প্রোডাকশন আইটি আউটেজ সিনারিও)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'Live Outage Lab — Incident #104:\nAlert: Production HTTPS portal is returning ERR_CERT_DATE_INVALID for external users, while internal health checks on port 8080 pass. What is your immediate triage and remediation plan?'
          : 'লাইভ আউটেজ ল্যাব — ইনসিডেন্ট #১০৪:\nঅ্যালার্ট: বাইরের ইউজারদের জন্য প্রোডাকশন HTTPS পোর্টালে ERR_CERT_DATE_INVALID দেখাচ্ছে, কিন্তু পোর্ট 8080-এ ইন্টারনাল হেলথ চেক পাস করছে। আপনার তাৎক্ষণিক ট্রায়াজ ও সমাধান পরিকল্পনা কী?'
    };
  }

  if (/(next interview question|পরবর্তী ইন্টারভিউ প্রশ্ন)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'Next Question:\nA Linux service fails to start after a config edit, and `systemctl status` shows exit code 1. What commands do you run to inspect the exact failure reason and validate the service unit?'
          : 'পরবর্তী প্রশ্ন:\nকনফিগারেশন এডিটের পর একটি Linux সার্ভিস স্টার্ট হচ্ছে না এবং `systemctl status` এক্সিট কোড ১ দেখাচ্ছে। আসল কারণ দেখতে এবং সার্ভিস ইউনিট যাচাই করতে কোন কমান্ডগুলো চালাবেন?'
    };
  }

  if (/(small hint without revealing|ছোট হিন্ট দিন)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'Hint: Think about the layer between IP connectivity and name resolution (DNS / DHCP Relay / IP Helper), or check logs with `journalctl -xeu <service>` and `nslookup`/`dig`.'
          : 'হিন্ট: IP কানেক্টিভিটি ও নেম রেজোলিউশনের মাঝের স্তর (DNS / DHCP Relay / IP Helper) নিয়ে ভাবুন, অথবা `journalctl -xeu <service>` ও `nslookup`/`dig` দিয়ে যাচাই করুন।'
    };
  }

  if (/(explain the ideal answer|আদর্শ উত্তর এবং বাস্তব কর্মক্ষেত্রের)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'Ideal Approach:\n1. Verify scope (single user vs. subnet/VLAN).\n2. Check layer-by-layer: link/VLAN tagging -> DHCP/IP -> DNS resolution -> firewall/TLS.\n3. Confirm with built-in tools (`ipconfig /all`, `nslookup`, `journalctl`, `openssl s_client`) and document root cause + prevention.'
          : 'আদর্শ পদ্ধতি:\n১. সমস্যার পরিধি যাচাই করুন (একজন ইউজার নাকি পুরো সাবনেট/VLAN)।\n২. ধাপে ধাপে চেক করুন: লিংক/VLAN ট্যাগিং -> DHCP/IP -> DNS -> ফায়ারওয়াল/TLS।\n৩. `ipconfig /all`, `nslookup`, `journalctl`, `openssl s_client` দিয়ে নিশ্চিত হয়ে রুট কজ ডকুমেন্ট করুন।'
    };
  }

  if (/(increase the difficulty|কঠিনতার মাত্রা পরের ধাপে)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'Harder Tier:\nAssume failover to the secondary DC/region also degraded because of stale DNS TTLs and split-brain state. How do you safely restore traffic without data corruption?'
          : 'কঠিন লেভেল:\nধরুন স্টেল DNS TTL এবং স্প্লিট-ব্রেইন স্টেটের কারণে সেকেন্ডারি DC/রিজিওনে ফেইলওভারও ব্যর্থ হয়েছে। ডেটা করাপশন ছাড়াই কীভাবে নিরাপদে ট্রাফিক পুনরুদ্ধার করবেন?'
    };
  }

  if (/(speaking|spoken|english|ielts|shy|conversation|স্পিকিং|ইংরেজি)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'Practice spoken English privately with our judgment-free AI Speaking Partner (with Bangla hints & Whisper accent support):\nhttps://ranatoolbox.com/tools/speaking-partner'
          : 'মানুষের সামনে জড়তা বা ভয় ছাড়াই এআই স্পিকিং পার্টনারের সাথে ইংরেজিতে কথা বলার প্র্যাকটিস করুন:\nhttps://ranatoolbox.com/tools/speaking-partner'
    };
  }

  if (/(class|course|crash course|bootcamp|fresh grad|graduate|enroll|register|কোর্স|ক্লাস|ভর্তি|রেজিস্ট্রেশন)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'Enroll in Fresh Graduate Career Launchpad live classes & crash courses to land your 1st job with industry experts:\nhttps://ranatoolbox.com/register'
          : 'ফ্রেশ গ্র্যাজুয়েটদের প্রথম চাকরি পাওয়ার লাইভ ক্লাস ও ক্র্যাশ কোর্সে আসন সংরক্ষণ করুন:\nhttps://ranatoolbox.com/register'
    };
  }

  if (/(pdf|editor|sign|whiteout|merge|split|docx|word to pdf|jpg to pdf|ats|resume|cv|পিডিএফ|এডিটর|রেজুমে|সিভি)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'Edit PDFs (text, images & signatures) or run a 100% private ATS Resume Check directly in your browser:\n• Online PDF Editor: https://ranatoolbox.com/tools/online-pdf-editor\n• ATS Resume Checker: https://ranatoolbox.com/tools/ats-resume-checker'
          : 'কোনো ফাইল আপলোড ছাড়াই ব্রাউজার থেকে ফ্রি পিডিএফ এডিট (লেখা, ছবি, স্বাক্ষর) এবং ATS রেজুমে চেক করতে ভিজিট করুন:\n• অনলাইন পিডিএফ এডিটর: https://ranatoolbox.com/tools/online-pdf-editor\n• ATS রেজুমে চেকার: https://ranatoolbox.com/tools/ats-resume-checker'
    };
  }

  if (/(bijoy|unicode|json|base64|qr|diff|বিজয়|বিজয়|ইউনিকোড)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'Try our free client-side Unicode ↔ Bijoy converter, JSON Formatter, Base64, Diff Checker, and QR Generator:\nhttps://ranatoolbox.com/tools/unicode-to-bijoy-converter\nAll tools: https://ranatoolbox.com/tools'
          : 'ফ্রি ইউনিকোড ↔ বিজয় কনভার্টার, JSON ফরম্যাটার, Base64 ও QR জেনারেটর ব্যবহার করুন এখানে:\nhttps://ranatoolbox.com/tools/unicode-to-bijoy-converter\nসব টুলস: https://ranatoolbox.com/tools'
    };
  }

  if (/(land|katha|bigha|shotangsho|emi|gpa|cgpa|age|photo|resize|জমি|শতাংশ|কাঠা|বিঘা|রিসাইজ|বয়স|বয়স)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'Use our free Bangladesh Land Unit Converter, Loan EMI, GPA, Age Calculator, and 300x300 BD Job Photo Resizer:\n• Land Converter: https://ranatoolbox.com/tools/bangladesh-land-unit-converter\n• 300x300 Job Photo: https://ranatoolbox.com/tools/bd-job-photo-resizer\n• Bank EMI Calculator: https://ranatoolbox.com/tools/emi-loan-calculator'
          : 'জমির পরিমাপ, লোন EMI, GPA, চাকরির বয়স হিসাব এবং ৩০০x৩০০ ছবি রিসাইজার ব্যবহার করুন এখানে:\n• জমির হিসাব: https://ranatoolbox.com/tools/bangladesh-land-unit-converter\n• ৩০০x৩০০ ছবি রিসাইজার: https://ranatoolbox.com/tools/bd-job-photo-resizer\n• লোন EMI ক্যালকুলেটর: https://ranatoolbox.com/tools/emi-loan-calculator'
    };
  }

  if (/(phishing|spoof|spam|eml|dkim|dmarc|spf|ফিশিং|স্পুফিং)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'Analyze suspicious emails, raw headers (SPF/DKIM/DMARC), and phishing links 100% locally in your browser:\nhttps://ranatoolbox.com/tools/phishing-email-detector'
          : 'সন্দেহজনক ইমেইল, হেডার (SPF/DKIM/DMARC) ও জাল লিংক অফলাইনে পরীক্ষা করুন এখানে:\nhttps://ranatoolbox.com/tools/phishing-email-detector'
    };
  }

  if (/(ssl|tls|dns|ping|ip lookup|password|hash|security|firewall|azure|entra|m365|active directory|cyber|নেটওয়ার্ক|সিকিউরিটি|পাসওয়ার্ড)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'Run free live SSL/TLS, DNS, and TCP Ping diagnostics in your browser:\n• SSL Inspector: https://ranatoolbox.com/tools/ssl-certificate-inspector\n• DNS Diagnostics: https://ranatoolbox.com/tools/dns-lookup-diagnostics\n• Security Runbooks: https://ranatoolbox.com/blog'
          : 'বিনামূল্যে SSL/TLS, DNS ও Ping ডায়াগনস্টিকস চালাতে ভিজিট করুন:\n• SSL চেকার: https://ranatoolbox.com/tools/ssl-certificate-inspector\n• DNS চেকার: https://ranatoolbox.com/tools/dns-lookup-diagnostics\n• আইটি সিকিউরিটি গাইড: https://ranatoolbox.com/blog'
    };
  }

  // Conversational natural-language matching
  if (/(hi|hello|hey|salam|assalam|নমস্কার|হ্যালো)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? 'Hello, this is Tomla, your personal assistant for today. How can I help?'
          : 'হ্যালো, আমি টমলা, আজ আপনার ব্যক্তিগত সহকারী। কীভাবে সাহায্য করতে পারি?'
    };
  }

  if (/(gildan|experience|work|job|career|techants|cobait|quantanite|অভিজ্ঞতা|কাজ)/.test(cmd)) {
    const current = portfolioData.experience[0];
    return {
      text:
        lang === 'en'
          ? `Currently: ${current.role} at ${current.company} (${current.period}, ${current.location}). Previously Support Engineer at Techants Solutions, COBAIT, and Quantanite.`
          : `বর্তমানে: ${current.company}-এ ${current.role} (${current.period})। এর আগে Techants Solutions, COBAIT এবং Quantanite-এ কাজ করেছেন।`
    };
  }

  if (/(cert|az-104|md-102|meta|coursera|education|degree|সার্টিফিকেট|শিক্ষা)/.test(cmd)) {
    const certs = portfolioData.educationAndCertifications.certifications
      .map((c) => `• ${c.name} (${c.date})`)
      .join('\n');
    return {
      text:
        lang === 'en'
          ? `Verified Credentials:\n${certs}`
          : `যাচাইকৃত সার্টিফিকেশন:\n${certs}`
    };
  }

  if (/(project|github|repo|portfolio|lab|প্রজেক্ট|গিটহাব)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? `There are ${portfolioData.projects.length} projects across Network, Endpoint, Cloud, and SecOps. Explore them on Console Home or at ${portfolioData.contact.github}.`
          : `নেটওয়ার্ক, এন্ডপয়েন্ট, ক্লাউড এবং SecOps মিলিয়ে মোট ${portfolioData.projects.length}টি প্রজেক্ট রয়েছে।`
    };
  }

  if (/(hire|contact|email|phone|reach|available|contract|যোগাযোগ|হায়ার)/.test(cmd)) {
    return {
      text:
        lang === 'en'
          ? `Reach Rana directly at ${portfolioData.contact.email} or via the "Hire Me" page (/contact).`
          : `সরাসরি যোগাযোগ করুন ${portfolioData.contact.email} অথবা "হায়ার মি" পেজে (/contact)।`
    };
  }

  return {
    text:
      lang === 'en'
        ? `Type "help" for terminal commands (about, skills, experience, certifications, neofetch, ping, ip, dns, ssl, emi) or ask a question.`
        : `টার্মিনাল কমান্ড দেখতে "help" লিখুন অথবা যেকোনো প্রশ্ন করুন।`
  };
}

export default function LiveChatWidget() {
  const { lang } = useTranslation();
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [availableModels, setAvailableModels] = useState<AvailableModel[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<string>('auto');
  const [activeTokenPct, setActiveTokenPct] = useState<number | null>(null);
  const [gifPlayCount, setGifPlayCount] = useState<number>(0);
  const [avatarPlayCount, setAvatarPlayCount] = useState<number>(0);
  const [showLauncherGif, setShowLauncherGif] = useState<boolean>(false);
  const [chipMode, setChipMode] = useState<ChipMode>('default');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: 'bot',
      text: 'Welcome to Cyber Deck | AI-powered space where you can learn & build anything',
      time: ''
    }
  ]);

  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const chipBarRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (showLauncherGif) return;
    const activate = () => setShowLauncherGif(true);
    const events = ['pointerdown', 'mousemove', 'scroll', 'keydown', 'touchstart'] as const;
    events.forEach((ev) => window.addEventListener(ev, activate, { once: true, passive: true }));
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, activate));
    };
  }, [showLauncherGif]);

  useEffect(() => {
    setGifPlayCount((c) => c + 1);
    setAvatarPlayCount((c) => c + 1);
  }, [pathname]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/chat')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.models)) {
          setAvailableModels(data.models);
          if (data.models.length <= 1) {
            setSelectedProvider('auto');
          }
        }
      })
      .catch(() => {
        // Ignore when offline or blocked
      });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const TERMINAL_COMMANDS = new Set([
    'help',
    'about',
    'skills',
    'experience',
    'certifications',
    'education',
    'contact',
    'neofetch'
  ]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const cmd = trimmed.toLowerCase();

    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistoryIndex(-1);

    if (cmd === 'clear') {
      setMessages([]);
      setInput('');
      setChipMode('default');
      return;
    }

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = { id: Date.now(), sender: 'user', text: trimmed, time };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');

    if (TOOL_ROUTES[cmd]) {
      const tool = TOOL_ROUTES[cmd];
      const botMsg: ChatMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        isMono: true,
        text: `Launching ${tool.label}...`,
        time
      };
      setMessages((prev) => [...prev, botMsg]);
      router.push(tool.path);
      return;
    }

    if (TERMINAL_COMMANDS.has(cmd)) {
      const reply = getBotReply(trimmed, lang);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: reply.text,
          isMono: reply.isMono,
          time
        }
      ]);
      return;
    }

    setIsTyping(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          provider: selectedProvider === 'auto' ? undefined : selectedProvider,
          messages: updatedMessages
            .filter((m) => m.id !== 1)
            .slice(-10)
            .map((m) => ({ sender: m.sender, text: m.text }))
        })
      });
      const data = await res.json();
      const isAi = Boolean(data?.reply && !data.fallback);
      const replyText = isAi ? data.reply : getBotReply(trimmed, lang).text;
      if (isAi) {
        if (Array.isArray(data.failedProviders) && data.failedProviders.length > 0) {
          setAvailableModels((prev) => {
            const next = prev.filter((m) => !data.failedProviders.includes(m.provider));
            if (next.length <= 1) setSelectedProvider('auto');
            return next;
          });
        }
        if (typeof data.tokenPct === 'number') {
          setActiveTokenPct(data.tokenPct);
          setAvailableModels((prev) =>
            prev.map((m) =>
              m.provider === data.provider ? { ...m, tokenPct: data.tokenPct } : m
            )
          );
        }
      }
      const providerDisplay = data?.provider ? PROVIDER_NAMES[data.provider] || data.provider : data?.model;
      const meta = isAi
        ? `${providerDisplay}${typeof data.tokenPct === 'number' ? ` · ${data.tokenPct}% avail` : ''}`
        : 'local-fallback';
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: replyText,
          meta,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch {
      const fallback = getBotReply(trimmed, lang);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: fallback.text,
          isMono: fallback.isMono,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = Math.min(historyIndex + 1, cmdHistory.length - 1);
      setHistoryIndex(nextIdx);
      setInput(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const toggleVoiceInput = () => {
    if (typeof window === 'undefined') return;
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          sender: 'bot',
          text:
            lang === 'en'
              ? 'Voice input is not supported in this browser. Please use Chrome or Edge.'
              : 'এই ব্রাউজারে ভয়েস ইনপুট সমর্থিত নয়। অনুগ্রহ করে Chrome বা Edge ব্যবহার করুন।',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event?.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setTimeout(() => inputRef.current?.focus(), 30);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleChipClick = (chip: SuggestionChip) => {
    if (isTyping) return;
    if (chip.nextMode) {
      setChipMode(chip.nextMode);
      chipBarRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
    }
    const promptToSend = lang === 'en' ? chip.prompt : chip.promptBn ?? chip.prompt;
    if (promptToSend) {
      sendMessage(promptToSend);
    }
  };

  const activeChips = CHIP_SETS[chipMode];

  return (
    <div className="fixed bottom-5 right-5 z-50 font-sans">
      {isOpen && (
        <div
          id="ops-live-chat-panel"
          role="dialog"
          aria-modal="false"
          aria-label="Ops Terminal and Live Chat"
          className="mb-3 w-80 sm:w-96 bg-slate-950/95 backdrop-blur-xl border border-cyan-400/40 rounded-2xl shadow-[0_0_35px_rgba(34,211,238,0.25)] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-slate-900 via-cyan-950/50 to-slate-900 border-b border-cyan-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                onMouseEnter={() => setAvatarPlayCount((c) => c + 1)}
                className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-cyan-500/15 border border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.3)] shrink-0 cursor-pointer"
              >
                <img
                  src={`/tom-avatar.gif?p=${avatarPlayCount}`}
                  alt="Tomla"
                  className="w-full h-full object-cover rounded-lg"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-950 animate-pulse" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xs font-mono font-bold text-white tracking-wider">
                  {lang === 'en' ? 'Tomla' : 'টমলা'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                launcherRef.current?.focus();
              }}
              aria-label="Close terminal and live chat"
              className="text-slate-400 hover:text-white font-mono text-xs w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-800/80 border border-transparent hover:border-slate-700 transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400"
            >
              ✕
            </button>
          </div>

          {/* Model Selector Bar */}
          <div className="px-3 py-2 bg-slate-900/60 border-b border-slate-800/80 flex items-center justify-between gap-2 font-mono text-[10px]">
            <select
              aria-label="Select AI Provider"
              value={availableModels.length <= 1 ? 'auto' : selectedProvider}
              disabled={availableModels.length <= 1}
              onChange={(e) => setSelectedProvider(e.target.value)}
              className={`flex-1 min-w-0 bg-slate-950/90 border border-slate-800 rounded-md px-2.5 py-1 text-slate-200 focus:outline-none focus:border-cyan-400/60 truncate ${
                availableModels.length <= 1 ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              <option value="auto">{lang === 'en' ? 'Auto' : 'অটো'}</option>
              {availableModels.length > 1 &&
                availableModels.map((m) => (
                  <option key={m.provider} value={m.provider}>
                    {PROVIDER_NAMES[m.provider] || m.provider}
                  </option>
                ))}
            </select>
            <span className="shrink-0 px-2.5 py-1 rounded-md border border-cyan-400/40 bg-cyan-500/10 text-cyan-300 font-bold tracking-wider shadow-[0_0_10px_rgba(34,211,238,0.12)]">
              {(() => {
                const chosen = availableModels.find((m) => m.provider === selectedProvider);
                const pct = chosen?.tokenPct ?? activeTokenPct;
                if (pct !== null) return lang === 'en' ? `${pct}% LEFT` : `${pct}% বাকি`;
                if (availableModels.length > 0) return lang === 'en' ? 'AUTO' : 'অটো';
                return lang === 'en' ? 'LOCAL' : 'লোকাল';
              })()}
            </span>
          </div>

          {/* Message Stream */}
          <div
            aria-live="polite"
            className="p-3.5 h-72 overflow-y-auto space-y-3 text-xs bg-[radial-gradient(ellipse_at_top,_rgba(34,211,238,0.06),_transparent_70%)]"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                {msg.id === 1 && msg.sender === 'bot' ? (
                  <div className="w-full rounded-xl p-3.5 bg-gradient-to-br from-cyan-500/15 via-slate-900/95 to-emerald-500/10 border border-cyan-400/40 shadow-[0_0_20px_rgba(34,211,238,0.14)] space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">
                      {lang === 'en' ? '// CYBER DECK AI CONCIERGE' : '// সাইবার ডেক এআই অ্যাসিস্ট্যান্ট'}
                    </div>
                    <div className="text-sm font-bold text-white leading-snug">
                      {lang === 'en' ? (
                        <>Welcome to <span className="text-cyan-300">Cyber Deck</span></>
                      ) : (
                        <><span className="text-cyan-300">সাইবার ডেক</span>-এ স্বাগতম</>
                      )}
                    </div>
                    <div className="text-xs text-slate-300 leading-relaxed">
                      {lang === 'en' ? (
                        <>AI-powered space where you can <span className="text-emerald-300 font-medium">learn &amp; build anything</span></>
                      ) : (
                        <>এআই-চালিত প্ল্যাটফর্ম, যেখানে আপনি <span className="text-emerald-300 font-medium">যেকোনো কিছু শিখতে ও তৈরি করতে পারেন</span></>
                      )}
                    </div>
                  </div>
                ) : (
                  <div
                    className={`max-w-[90%] rounded-xl px-3.5 py-2.5 whitespace-pre-wrap leading-relaxed ${
                      msg.isMono ? 'font-mono text-[11px]' : ''
                    } ${
                      msg.sender === 'user'
                        ? 'bg-gradient-to-r from-cyan-600/30 to-cyan-500/20 border border-cyan-400/50 text-white shadow-[0_0_12px_rgba(34,211,238,0.12)]'
                        : 'bg-slate-900/90 border border-slate-800 text-slate-200'
                    }`}
                  >
                    {msg.text}
                  </div>
                )}
                <span className="text-[9px] font-mono text-slate-500 mt-1 px-0.5">
                  {msg.time || (lang === 'en' ? 'NOW' : 'এখনই')}
                </span>
              </div>
            ))}
            {isTyping && (
              <div className="flex items-start">
                <div className="bg-slate-900/90 border border-cyan-500/30 text-cyan-400 rounded-xl px-3.5 py-2 font-mono text-[11px] animate-pulse">
                  {lang === 'en' ? 'executing...' : 'উত্তর তৈরি হচ্ছে...'}
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Context-Aware Suggestion Chip Bar */}
          <div
            ref={chipBarRef}
            role="toolbar"
            aria-label={lang === 'en' ? 'Suggested prompts' : 'সাজেস্টেড প্রম্পট'}
            onWheel={(e) => {
              if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.currentTarget.scrollLeft += e.deltaY;
              }
            }}
            style={{ opacity: input.length > 0 ? 0.45 : 1 }}
            className="cyber-chip-bar border-t border-slate-800/80 bg-slate-950/90"
          >
            {activeChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                disabled={isTyping}
                onClick={() => handleChipClick(chip)}
                className="cyber-chip font-mono"
              >
                <span className="text-[#10b981] font-bold" aria-hidden="true">
                  &gt;
                </span>
                <span>{lang === 'en' ? chip.label : chip.labelBn}</span>
              </button>
            ))}
          </div>

          {/* Command / Chat Input */}
          <form onSubmit={handleSubmit} className="p-2.5 border-t border-slate-800/60 bg-slate-950/90 flex items-center gap-2">
            <button
              type="button"
              onClick={toggleVoiceInput}
              aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
              title={isListening ? 'Listening... click to stop' : 'Voice input'}
              className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center border transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                isListening
                  ? 'bg-red-500/20 border-red-400 text-red-400 animate-pulse shadow-[0_0_12px_rgba(248,113,113,0.4)]'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
              </svg>
            </button>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleInputKeyDown}
              aria-label="Terminal command or chat message"
              placeholder={isListening ? (lang === 'en' ? 'Listening...' : 'শুনছি...') : (lang === 'en' ? 'Ask or type command (help)...' : 'প্রশ্ন বা কমান্ড লিখুন (help)...')}
              className="flex-1 bg-slate-900/80 border border-slate-800 focus:border-cyan-400 rounded-full px-3.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 outline-none font-mono transition-colors"
            />
            <button
              type="submit"
              aria-label={lang === 'en' ? 'Send message' : 'বার্তা পাঠান'}
              className="w-8 h-8 shrink-0 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center transition-all shadow-[0_0_14px_rgba(37,99,235,0.45)] focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button (hidden when panel is open since header has X) */}
      {!isOpen && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setIsOpen(true)}
          onMouseEnter={() => setGifPlayCount((c) => c + 1)}
          aria-expanded={isOpen}
          aria-controls="ops-live-chat-panel"
          aria-label="Open Tomla"
          className="ml-auto block bg-transparent border-0 p-0 hover:scale-105 transition-transform focus:outline-none focus:ring-2 focus:ring-cyan-400 rounded-xl"
        >
          {showLauncherGif ? (
            <img
              src={`/live-agent-btn.gif?p=${gifPlayCount}`}
              alt={lang === 'en' ? 'Tomla' : 'টমলা'}
              width={168}
              height={112}
              loading="lazy"
              decoding="async"
              className="w-[168px] h-[112px] object-contain block drop-shadow-[0_0_14px_rgba(34,211,238,0.35)]"
            />
          ) : (
            <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-900/95 border border-cyan-400/50 text-cyan-300 font-mono text-xs font-bold shadow-[0_0_14px_rgba(34,211,238,0.35)]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{lang === 'en' ? 'Ask Tomla AI' : 'টমলা AI'}</span>
            </span>
          )}
        </button>
      )}
    </div>
  );
}

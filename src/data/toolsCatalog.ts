export type ToolCatalogItem = {
  id: string;
  tab: 'pdf' | 'dev_tools' | 'security' | 'math' | 'helpers';
  sub: string;
  labelEn: string;
  labelBn: string;
  href: string;
};

export const TOOL_CATALOG: ToolCatalogItem[] = [
  // Default Top 6 order
  {
    id: 'ats_checker',
    tab: 'pdf',
    sub: 'ats_checker',
    labelEn: 'ATS Resume Checker',
    labelBn: 'ATS রেজুমে চেকার',
    href: '/toolbox?tab=pdf&sub=ats_checker'
  },
  {
    id: 'merge',
    tab: 'pdf',
    sub: 'merge',
    labelEn: 'Merge PDF',
    labelBn: 'পিডিএফ মার্জ',
    href: '/toolbox?tab=pdf&sub=merge'
  },
  {
    id: 'unicode',
    tab: 'dev_tools',
    sub: 'unicode',
    labelEn: 'Unicode ↔ Bijoy',
    labelBn: 'ইউনিকোড ↔ বিজয়',
    href: '/toolbox?tab=dev_tools&sub=unicode'
  },
  {
    id: 'land',
    tab: 'math',
    sub: 'land',
    labelEn: 'BD Land Converter',
    labelBn: 'জমির পরিমাপ (শতাংশ/কাঠা)',
    href: '/toolbox?tab=math&sub=land'
  },
  {
    id: 'resize',
    tab: 'helpers',
    sub: 'resize',
    labelEn: '300x300 Job Photo',
    labelBn: 'চাকরির ছবি রিসাইজার',
    href: '/toolbox?tab=helpers&sub=resize'
  },
  {
    id: 'ssl',
    tab: 'security',
    sub: 'ssl',
    labelEn: 'SSL & DNS Inspector',
    labelBn: 'SSL ও DNS চেকার',
    href: '/toolbox?tab=security&sub=ssl'
  },
  // Additional Toolbox utilities that rise when clicked
  {
    id: 'editor',
    tab: 'pdf',
    sub: 'editor',
    labelEn: 'Online PDF Editor',
    labelBn: 'অনলাইন পিডিএফ এডিটর',
    href: '/toolbox?tab=pdf&sub=editor'
  },
  {
    id: 'split',
    tab: 'pdf',
    sub: 'split',
    labelEn: 'Split PDF',
    labelBn: 'পিডিএফ স্প্লিট',
    href: '/toolbox?tab=pdf&sub=split'
  },
  {
    id: 'jpg_to_pdf',
    tab: 'pdf',
    sub: 'jpg_to_pdf',
    labelEn: 'JPG to PDF',
    labelBn: 'ছবি থেকে পিডিএফ',
    href: '/toolbox?tab=pdf&sub=jpg_to_pdf'
  },
  {
    id: 'word_to_pdf',
    tab: 'pdf',
    sub: 'word_to_pdf',
    labelEn: 'Word to PDF',
    labelBn: 'ওয়ার্ড থেকে পিডিএফ',
    href: '/toolbox?tab=pdf&sub=word_to_pdf'
  },
  {
    id: 'organize',
    tab: 'pdf',
    sub: 'organize',
    labelEn: 'PDF Organizer',
    labelBn: 'পিডিএফ অর্গানাইজার',
    href: '/toolbox?tab=pdf&sub=organize'
  },
  {
    id: 'json',
    tab: 'dev_tools',
    sub: 'json',
    labelEn: 'JSON Formatter',
    labelBn: 'JSON ফরম্যাটার',
    href: '/toolbox?tab=dev_tools&sub=json'
  },
  {
    id: 'qr',
    tab: 'dev_tools',
    sub: 'qr',
    labelEn: 'QR Generator',
    labelBn: 'QR কোড জেনারেটর',
    href: '/toolbox?tab=dev_tools&sub=qr'
  },
  {
    id: 'base64',
    tab: 'dev_tools',
    sub: 'base64',
    labelEn: 'Base64 Encoder',
    labelBn: 'Base64 এনকোডার',
    href: '/toolbox?tab=dev_tools&sub=base64'
  },
  {
    id: 'diff',
    tab: 'dev_tools',
    sub: 'diff',
    labelEn: 'Diff Checker',
    labelBn: 'টেক্সট ডিফ চেকার',
    href: '/toolbox?tab=dev_tools&sub=diff'
  },
  {
    id: 'color',
    tab: 'dev_tools',
    sub: 'color',
    labelEn: 'Color Picker',
    labelBn: 'কালার পিকার',
    href: '/toolbox?tab=dev_tools&sub=color'
  },
  {
    id: 'lorem',
    tab: 'dev_tools',
    sub: 'lorem',
    labelEn: 'Lorem Ipsum',
    labelBn: 'লরেম ইপসাম',
    href: '/toolbox?tab=dev_tools&sub=lorem'
  },
  {
    id: 'dns',
    tab: 'security',
    sub: 'dns',
    labelEn: 'DNS Diagnostics',
    labelBn: 'DNS ডায়াগনস্টিকস',
    href: '/toolbox?tab=security&sub=dns'
  },
  {
    id: 'ping',
    tab: 'security',
    sub: 'ping',
    labelEn: 'Ping Monitor',
    labelBn: 'পিং মনিটর',
    href: '/toolbox?tab=security&sub=ping'
  },
  {
    id: 'ip',
    tab: 'security',
    sub: 'ip',
    labelEn: 'IP Lookup',
    labelBn: 'IP লুকআপ',
    href: '/toolbox?tab=security&sub=ip'
  },
  {
    id: 'pwd',
    tab: 'security',
    sub: 'pwd',
    labelEn: 'Password Generator',
    labelBn: 'পাসওয়ার্ড জেনারেটর',
    href: '/toolbox?tab=security&sub=pwd'
  },
  {
    id: 'hash',
    tab: 'security',
    sub: 'hash',
    labelEn: 'Hash Generator',
    labelBn: 'হ্যাশ জেনারেটর',
    href: '/toolbox?tab=security&sub=hash'
  },
  {
    id: 'cipher',
    tab: 'security',
    sub: 'cipher',
    labelEn: 'Text Cipher',
    labelBn: 'টেক্সট সাইফার',
    href: '/toolbox?tab=security&sub=cipher'
  },
  {
    id: 'emi',
    tab: 'math',
    sub: 'emi',
    labelEn: 'EMI Calculator',
    labelBn: 'লোন EMI ক্যালকুলেটর',
    href: '/toolbox?tab=math&sub=emi'
  },
  {
    id: 'gpa',
    tab: 'math',
    sub: 'gpa',
    labelEn: 'GPA Calculator',
    labelBn: 'GPA ক্যালকুলেটর',
    href: '/toolbox?tab=math&sub=gpa'
  },
  {
    id: 'age',
    tab: 'math',
    sub: 'age',
    labelEn: 'Age Calculator',
    labelBn: 'বয়স ক্যালকুলেটর',
    href: '/toolbox?tab=math&sub=age'
  },
  {
    id: 'pct',
    tab: 'math',
    sub: 'pct',
    labelEn: 'Percentage Calc',
    labelBn: 'শতাংশ হিসাব',
    href: '/toolbox?tab=math&sub=pct'
  },
  {
    id: 'sci_calc',
    tab: 'math',
    sub: 'sci_calc',
    labelEn: 'Scientific Calc',
    labelBn: 'সায়েন্টিফিক ক্যালকুলেটর',
    href: '/toolbox?tab=math&sub=sci_calc'
  },
  {
    id: 'yt',
    tab: 'helpers',
    sub: 'yt',
    labelEn: 'YT Thumbnail Grabber',
    labelBn: 'ইউটিউব থাম্বনেইল',
    href: '/toolbox?tab=helpers&sub=yt'
  },
  {
    id: 'video_dl',
    tab: 'helpers',
    sub: 'video_dl',
    labelEn: 'Video Downloader',
    labelBn: 'ভিডিও ডাউনলোডার',
    href: '/toolbox?tab=helpers&sub=video_dl'
  },
  {
    id: 'word',
    tab: 'helpers',
    sub: 'word',
    labelEn: 'Word Counter',
    labelBn: 'ওয়ার্ড কাউন্টার',
    href: '/toolbox?tab=helpers&sub=word'
  },
  {
    id: 'case',
    tab: 'helpers',
    sub: 'case',
    labelEn: 'Text Case Converter',
    labelBn: 'টেক্সট কেস কনভার্টার',
    href: '/toolbox?tab=helpers&sub=case'
  }
];

const LOCAL_STORAGE_KEY = 'rana_toolbox_clicks_v1';

export function getLocalToolClicks(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function recordToolClick(toolId: string) {
  if (typeof window === 'undefined' || !toolId) return;
  try {
    const current = getLocalToolClicks();
    current[toolId] = (Number(current[toolId]) || 0) + 1;
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }

  try {
    const payload = JSON.stringify({ toolId });
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/tool-clicks', blob);
    } else {
      fetch('/api/tool-clicks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true
      }).catch(() => {});
    }
  } catch {
    // Ignore network errors
  }
}

export function sortToolsByClicks(
  counts: Record<string, number>,
  limit = 6
): (ToolCatalogItem & { clicks: number })[] {
  return TOOL_CATALOG.map((item, idx) => ({
    ...item,
    clicks: Number(counts[item.id]) || 0,
    _idx: idx
  }))
    .sort((a, b) => {
      if (b.clicks !== a.clicks) return b.clicks - a.clicks;
      return a._idx - b._idx;
    })
    .slice(0, limit)
    .map(({ _idx, ...rest }) => rest);
}

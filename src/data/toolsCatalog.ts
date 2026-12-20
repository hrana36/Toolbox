export type ToolFaq = {
  qEn: string;
  aEn: string;
  qBn: string;
  aBn: string;
};

export type ToolCatalogItem = {
  id: string;
  slug: string;
  tab: 'pdf' | 'dev_tools' | 'security' | 'math' | 'helpers';
  sub: string;
  labelEn: string;
  labelBn: string;
  href: string;
  seoTitleEn: string;
  seoTitleBn: string;
  seoDescEn: string;
  seoDescBn: string;
  keywords: string[];
  stepsEn: string[];
  stepsBn: string[];
  faqs: ToolFaq[];
};

export const TOOL_CATALOG: ToolCatalogItem[] = [
  {
    id: 'editor',
    slug: 'online-pdf-editor',
    tab: 'pdf',
    sub: 'editor',
    labelEn: 'Online PDF Editor',
    labelBn: 'অনলাইন পিডিএফ এডিটর',
    href: '/tools/online-pdf-editor',
    seoTitleEn: 'Free Online PDF Editor — Edit, Delete & Add Text, Images & Signature (No Upload)',
    seoTitleBn: 'ফ্রি অনলাইন পিডিএফ এডিটর — টেক্সট এডিট, ছবি ও স্বাক্ষর যোগ করুন',
    seoDescEn:
      'Edit PDF files directly in your browser with zero server uploads. Edit or delete existing PDF text, add new text (English & Bangla), whiteout areas, and insert images or handwritten signatures.',
    seoDescBn:
      'কোনো ফাইল আপলোড ছাড়াই ব্রাউজার থেকে ফ্রি পিডিএফ এডিট করুন। লেখা পরিবর্তন বা ডিলিট করুন, নতুন লেখা, ছবি ও ডিজিটাল স্বাক্ষর যোগ করুন।',
    keywords: [
      'free online pdf editor no upload',
      'edit pdf text online free',
      'add signature to pdf browser',
      'delete text from pdf free',
      'client-side pdf editor',
      'ফ্রি অনলাইন পিডিএফ এডিটর',
      'পিডিএফ এডিট ও স্বাক্ষর যোগ'
    ],
    stepsEn: [
      'Upload any PDF file from your computer or phone (stays 100% in browser memory).',
      'Click existing text to edit or delete it, or select Add Text, Whiteout, Add Image, or Add Signature.',
      'Click Download Edited PDF to save your updated document immediately.'
    ],
    stepsBn: [
      'আপনার ডিভাইস থেকে যেকোনো PDF ফাইল নির্বাচন করুন (সার্ভারে আপলোড হয় না)।',
      'বিদ্যমান লেখায় ক্লিক করে এডিট/ডিলিট করুন অথবা নতুন লেখা, ছবি ও স্বাক্ষর যোগ করুন।',
      'সবশেষে Download Edited PDF বাটনে ক্লিক করে সেভ করুন।'
    ],
    faqs: [
      {
        qEn: 'Does this online PDF editor upload my PDF to any server?',
        aEn: 'No. All PDF rendering, text detection, whiteout, image placement, and export happen locally inside your browser using pdfjs-dist and pdf-lib.',
        qBn: 'এই পিডিএফ এডিটরে কি আমার ফাইল সার্ভারে আপলোড হয়?',
        aBn: 'না। সব প্রসেসিং আপনার ব্রাউজারের ভেতরেই সম্পূর্ণ অফলাইনে হয়, কোনো ফাইল সার্ভারে পাঠানো হয় না।'
      },
      {
        qEn: 'Can I draw or type a signature and add Bangla text to a PDF?',
        aEn: 'Yes. You can draw a signature, type a styled signature, or upload a signature image, and add both English and Bengali Unicode text.',
        qBn: 'পিডিএফে কি স্বাক্ষর আঁকা বা বাংলা লেখা যোগ করা যাবে?',
        aBn: 'হ্যাঁ, হাতের স্বাক্ষর আঁকা, টাইপ করা বা ছবি আপলোড করার পাশাপাশি বাংলা ও ইংরেজি উভয় ভাষায় লেখা যোগ করা যায়।'
      }
    ]
  },
  {
    id: 'ats_checker',
    slug: 'ats-resume-checker',
    tab: 'pdf',
    sub: 'ats_checker',
    labelEn: 'ATS Resume Checker',
    labelBn: 'ATS রেজুমে চেকার',
    href: '/tools/ats-resume-checker',
    seoTitleEn: 'Free ATS Resume Checker — Scan PDF & DOCX Resumes Offline (Zero Upload)',
    seoTitleBn: 'ফ্রি ATS রেজুমে ও সিভি স্কোর চেকার — অফলাইন সিভি অডিট',
    seoDescEn:
      'Test your resume against any job description locally in your browser. Extract keywords, check ATS formatting, audit action verbs, and get an instant ATS match score without uploading your CV.',
    seoDescBn:
      'চাকরির বিজ্ঞপ্তির সাথে আপনার সিভি মিলিয়ে তাৎক্ষণিক ATS স্কোর দেখুন। মিসিং কীওয়ার্ড ও ফরম্যাটিং ত্রুটি খুঁজে বের করুন সম্পূর্ণ নিরাপদে।',
    keywords: [
      'free ats resume checker no signup',
      'ats cv score checker offline',
      'resume keyword matcher pdf docx',
      'check resume ats compatibility free',
      'ফ্রি ATS সিভি চেকার',
      'রেজুমে স্কোর চেকার বাংলাদেশ'
    ],
    stepsEn: [
      'Upload your .pdf, .docx, or .txt resume or paste your CV text.',
      'Paste the target job description to compare required skills and keywords.',
      'Review your ATS score, missing keywords, and formatting audit privately.'
    ],
    stepsBn: [
      'আপনার .pdf, .docx বা .txt সিভি আপলোড করুন অথবা টেক্সট পেস্ট করুন।',
      'টার্গেট জব ডেসক্রিপশন পেস্ট করুন।',
      'তাৎক্ষণিক ATS স্কোর এবং মিসিং কীওয়ার্ডের তালিকা দেখে সিভি উন্নত করুন।'
    ],
    faqs: [
      {
        qEn: 'Is my resume stored or shared when I run the ATS scan?',
        aEn: 'Never. Resume parsing and keyword analysis execute 100% client-side in browser memory.',
        qBn: 'ATS স্ক্যান করার সময় কি আমার সিভি সংরক্ষণ করা হয়?',
        aBn: 'না। সম্পূর্ণ বিশ্লেষণ আপনার ব্রাউজারেই হয়, তাই আপনার ব্যক্তিগত তথ্য শতভাগ সুরক্ষিত থাকে।'
      }
    ]
  },
  {
    id: 'merge',
    slug: 'merge-pdf',
    tab: 'pdf',
    sub: 'merge',
    labelEn: 'Merge PDF',
    labelBn: 'পিডিএফ মার্জ',
    href: '/tools/merge-pdf',
    seoTitleEn: 'Free Merge PDF Offline — Combine Multiple PDFs Without Uploading',
    seoTitleBn: 'ফ্রি পিডিএফ মার্জ — একাধিক PDF একত্রিত করুন অফলাইনে',
    seoDescEn:
      'Combine multiple PDF files into a single document directly in your browser with zero file size upload delays and complete privacy.',
    seoDescBn:
      'কোনো লিমিট বা সার্ভারে আপলোড ছাড়াই ব্রাউজার থেকে একাধিক PDF ফাইল একটি ফাইলে একত্রিত করুন।',
    keywords: ['merge pdf free no upload', 'combine pdf files offline', 'ফ্রি পিডিএফ জোড়া লাগানোর টুল'],
    stepsEn: [
      'Select two or more PDF files from your device.',
      'Click Merge PDFs to join pages cleanly in order.',
      'Download your merged PDF immediately.'
    ],
    stepsBn: ['দুটি বা ততোধিক PDF ফাইল নির্বাচন করুন।', 'Merge বাটনে ক্লিক করুন।', 'একত্রিত PDF ডাউনলোড করুন।'],
    faqs: [
      {
        qEn: 'Is there a page or upload limit for merging PDFs?',
        aEn: 'Because everything runs locally in your browser without server uploads, there are no server queue limits.',
        qBn: 'পিডিএফ মার্জ করতে কি কোনো পেজ বা ফাইল সাইজ লিমিট আছে?',
        aBn: 'সার্ভার আপলোড না থাকায় কোনো সার্ভার সাইড লিমিট নেই—যত ইচ্ছা মার্জ করতে পারবেন।'
      }
    ]
  },
  {
    id: 'split',
    slug: 'split-pdf',
    tab: 'pdf',
    sub: 'split',
    labelEn: 'Split PDF',
    labelBn: 'পিডিএফ স্প্লিট',
    href: '/tools/split-pdf',
    seoTitleEn: 'Free Split PDF Online — Extract PDF Pages Client-Side (No Upload)',
    seoTitleBn: 'ফ্রি পিডিএফ স্প্লিট — নির্দিষ্ট পেজ আলাদা করুন অফলাইনে',
    seoDescEn:
      'Extract specific pages or page ranges from any PDF directly inside your browser without uploading sensitive files.',
    seoDescBn: 'যেকোনো পিডিএফ থেকে পছন্দের পেজ বা রেঞ্জ আলাদা করে নতুন পিডিএফ তৈরি করুন সম্পূর্ণ অফলাইনে।',
    keywords: ['split pdf online free offline', 'extract pages from pdf no upload', 'পিডিএফ পেজ আলাদা করার টুল'],
    stepsEn: [
      'Choose a PDF file to split.',
      'Enter custom page numbers or ranges (e.g., 1-3, 5).',
      'Click Split PDF to download extracted pages.'
    ],
    stepsBn: ['পিডিএফ ফাইল আপলোড করুন।', 'প্রয়োজনীয় পেজ নম্বর বা রেঞ্জ লিখুন।', 'Split বাটনে ক্লিক করে ডাউনলোড করুন।'],
    faqs: [
      {
        qEn: 'Can I extract a specific range like pages 2 to 5?',
        aEn: 'Yes. Enter ranges like 2-5 or comma-separated pages like 1,3,5 to extract them cleanly.',
        qBn: 'আমি কি নির্দিষ্ট পেজ রেঞ্জ যেমন ২ থেকে ৫ আলাদা করতে পারব?',
        aBn: 'হ্যাঁ, 2-5 অথবা 1,3,5 লিখে নির্দিষ্ট পেজ আলাদা করতে পারবেন।'
      }
    ]
  },
  {
    id: 'organize',
    slug: 'organize-pdf-pages',
    tab: 'pdf',
    sub: 'organize',
    labelEn: 'PDF Page Organizer',
    labelBn: 'পিডিএফ পেজ অর্গানাইজার',
    href: '/tools/organize-pdf-pages',
    seoTitleEn: 'Free PDF Page Organizer — Reorder & Delete PDF Pages Offline',
    seoTitleBn: 'ফ্রি পিডিএফ পেজ অর্গানাইজার — পেজ সাজান ও ডিলিট করুন',
    seoDescEn:
      'Reorder, rearrange, or remove unwanted pages from a PDF document locally in your browser with zero uploads.',
    seoDescBn: 'পিডিএফ ফাইলের পেজগুলো পছন্দমতো সাজান বা অপ্রয়োজনীয় পেজ বাদ দিন সম্পূর্ণ ব্রাউজারে।',
    keywords: ['reorder pdf pages free offline', 'delete pdf pages client side', 'পিডিএফ পেজ সাজানোর টুল'],
    stepsEn: ['Upload your PDF file.', 'Reorder or remove unwanted pages.', 'Export the reordered PDF instantly.'],
    stepsBn: ['পিডিএফ ফাইল আপলোড করুন।', 'পেজের ক্রম পরিবর্তন করুন বা অপ্রয়োজনীয় পেজ মুছুন।', 'নতুন PDF ডাউনলোড করুন।'],
    faqs: [
      {
        qEn: 'Does reordering PDF pages preserve quality?',
        aEn: 'Yes. Original vector text and embedded images are preserved losslessly by pdf-lib.',
        qBn: 'পেজ সাজালে কি পিডিএফ-এর কোয়ালিটি নষ্ট হয়?',
        aBn: 'না, মূল টেক্সট এবং ছবির গুণমান সম্পূর্ণ অক্ষুণ্ণ থাকে।'
      }
    ]
  },
  {
    id: 'jpg_to_pdf',
    slug: 'jpg-to-pdf-converter',
    tab: 'pdf',
    sub: 'jpg_to_pdf',
    labelEn: 'JPG / Image to PDF',
    labelBn: 'ছবি থেকে পিডিএফ',
    href: '/tools/jpg-to-pdf-converter',
    seoTitleEn: 'Free JPG & PNG to PDF Converter Offline — Zero Server Uploads',
    seoTitleBn: 'ফ্রি JPG ও PNG ছবি থেকে PDF কনভার্টার — অফলাইন ও নিরাপদ',
    seoDescEn:
      'Convert JPG, PNG, WebP, and scanned document photos into a clean PDF document 100% locally in browser memory.',
    seoDescBn: 'কোনো ওয়াটারমার্ক বা আপলোড ছাড়াই JPG, PNG বা ডকুমেন্টের ছবি থেকে মুহূর্তে PDF তৈরি করুন।',
    keywords: ['jpg to pdf free no upload', 'png to pdf converter offline', 'ছবি থেকে পিডিএফ করার নিয়ম'],
    stepsEn: ['Select one or more JPG/PNG images.', 'Click Convert to PDF.', 'Download the combined PDF file.'],
    stepsBn: ['এক বা একাধিক ছবি নির্বাচন করুন।', 'Convert বাটনে ক্লিক করুন।', 'তৈরি হওয়া PDF ডাউনলোড করুন।'],
    faqs: [
      {
        qEn: 'Are watermarks added to converted PDFs?',
        aEn: 'No watermarks are ever added, and all conversion runs offline in your browser.',
        qBn: 'কনভার্ট করা পিডিএফে কি কোনো জলছাপ (Watermark) থাকে?',
        aBn: 'না, কোনো জলছাপ থাকে না এবং সম্পূর্ণ বিনামূল্যে ব্যবহার করা যায়।'
      }
    ]
  },
  {
    id: 'word_to_pdf',
    slug: 'word-to-pdf-converter',
    tab: 'pdf',
    sub: 'word_to_pdf',
    labelEn: 'Word to PDF Converter',
    labelBn: 'ওয়ার্ড থেকে পিডিএফ',
    href: '/tools/word-to-pdf-converter',
    seoTitleEn: 'Free Word (.docx) to PDF Converter — Convert Offline in Browser',
    seoTitleBn: 'ফ্রি ওয়ার্ড (.docx) থেকে পিডিএফ কনভার্টার — অফলাইন টুল',
    seoDescEn:
      'Convert Microsoft Word (.docx) documents into clean PDFs locally inside your browser without uploading resumes or contracts.',
    seoDescBn: 'গোপনীয় ডকুমেন্ট সার্ভারে না পাঠিয়েই ব্রাউজার থেকে ওয়ার্ড (.docx) ফাইল পিডিএফে রূপান্তর করুন।',
    keywords: ['word to pdf converter offline free', 'docx to pdf no upload', 'ওয়ার্ড থেকে পিডিএফ কনভার্টার'],
    stepsEn: ['Select a .docx Word document.', 'Click Convert to PDF.', 'Download your generated PDF.'],
    stepsBn: ['.docx ওয়ার্ড ফাইল নির্বাচন করুন।', 'Convert বাটনে ক্লিক করুন।', 'PDF ডাউনলোড করুন।'],
    faqs: [
      {
        qEn: 'Does Word to PDF work without Microsoft Office installed?',
        aEn: 'Yes. It parses .docx directly in your browser using Mammoth and generates a clean PDF.',
        qBn: 'ওয়ার্ড থেকে পিডিএফ করতে কি MS Word ইনস্টল থাকতে হবে?',
        aBn: 'না, ব্রাউজারেই সরাসরি .docx ফাইল পিডিএফে রূপান্তর হয়।'
      }
    ]
  },
  {
    id: 'unicode',
    slug: 'unicode-to-bijoy-converter',
    tab: 'dev_tools',
    sub: 'unicode',
    labelEn: 'Unicode ↔ Bijoy Converter',
    labelBn: 'ইউনিকোড ↔ বিজয় কনভার্টার',
    href: '/tools/unicode-to-bijoy-converter',
    seoTitleEn: 'Free Unicode to Bijoy & Bijoy to Unicode Converter (ইউনিকোড ↔ বিজয়)',
    seoDescEn:
      'Convert Bangla Unicode text (Avro) to Bijoy ANSI (SutonnyMJ) and back instantly with accurate juktakhor and punctuation mapping.',
    seoTitleBn: 'ইউনিকোড থেকে বিজয় এবং বিজয় থেকে ইউনিকোড কনভার্টার (SutonnyMJ ↔ Avro)',
    seoDescBn:
      'নির্ভুল যুক্তাক্ষরসহ বাংলা ইউনিকোড (অভ্র) থেকে বিজয় (SutonnyMJ) এবং বিজয় থেকে ইউনিকোডে রূপান্তর করুন তাৎক্ষণিক।',
    keywords: [
      'unicode to bijoy converter bangladesh',
      'bijoy to unicode converter free',
      'avro to bijoy sutonnymj',
      'ইউনিকোড থেকে বিজয় কনভার্টার',
      'বিজয় থেকে ইউনিকোড'
    ],
    stepsEn: [
      'Paste Bangla Unicode (Avro) or Bijoy ANSI text.',
      'Click Convert to Bijoy or Convert to Unicode.',
      'Copy the converted Bangla text in one click.'
    ],
    stepsBn: ['বাংলা ইউনিকোড বা বিজয় লেখা পেস্ট করুন।', 'রূপান্তর বাটনে ক্লিক করুন।', 'এক ক্লিকে কপি করে ব্যবহার করুন।'],
    faqs: [
      {
        qEn: 'Does this converter handle SutonnyMJ fonts for Illustrator and Photoshop?',
        aEn: 'Yes. Output from Unicode to Bijoy works directly with SutonnyMJ in Adobe Illustrator, Photoshop, and InDesign.',
        qBn: 'এই কনভার্টারের লেখা কি SutonnyMJ বা ফটোশপ-ইলাস্ট্রেটরে কাজ করে?',
        aBn: 'হ্যাঁ, ইউনিকোড থেকে বিজয় কনভার্ট করা লেখা সরাসরি SutonnyMJ ফন্টে কাজ করে।'
      }
    ]
  },
  {
    id: 'land',
    slug: 'bangladesh-land-unit-converter',
    tab: 'math',
    sub: 'land',
    labelEn: 'BD Land Unit Converter',
    labelBn: 'জমির পরিমাপ (শতাংশ/কাঠা)',
    href: '/tools/bangladesh-land-unit-converter',
    seoTitleEn: 'Bangladesh Land Unit Converter — Shotangsho, Katha, Bigha, Acre, Sq Ft',
    seoTitleBn: 'বাংলাদেশ জমির পরিমাপ ক্যালকুলেটর — শতাংশ, কাঠা, বিঘা, একর ও বর্গফুট',
    seoDescEn:
      'Accurate Bangladeshi land measurement converter between Shotangsho (Decimal), Katha, Bigha, Acre, Hectare, Square Feet, and Ojutangsho.',
    seoDescBn:
      'বাংলাদেশের প্রচলিত হিসাব অনুযায়ী শতাংশ (ডেসিমাল), কাঠা, বিঘা, একর, অযুতাংশ ও বর্গফুট সঠিক হিসাব করুন।',
    keywords: [
      'bangladesh land unit converter katha bigha shotangsho',
      'katha to decimal bangladesh',
      'bigha to katha calculator bd',
      'জমির হিসাব ক্যালকুলেটর শতাংশ কাঠা বিঘা'
    ],
    stepsEn: [
      'Enter the land quantity.',
      'Choose source unit (e.g., Decimal/Shotangsho) and target unit (e.g., Katha or Bigha).',
      'View instant conversion using official Bangladeshi standards (1 Katha = 1.65 Shotangsho / 720 sq ft).'
    ],
    stepsBn: ['জমির পরিমাণ লিখুন।', 'কোন একক থেকে কোন এককে নিতে চান নির্বাচন করুন।', 'সঠিক ফলাফল দেখুন।'],
    faqs: [
      {
        qEn: 'How many Square Feet is 1 Shotangsho and 1 Katha in Bangladesh?',
        aEn: 'In Bangladesh standard measurement, 1 Shotangsho (Decimal) = 435.6 sq ft and 1 Katha = 720 sq ft (approx 1.6529 Shotangsho).',
        qBn: 'বাংলাদেশে ১ শতাংশ ও ১ কাঠা সমান কত বর্গফুট?',
        aBn: 'সরকারি হিসাব অনুযায়ী ১ শতাংশ = ৪৩৫.৬ বর্গফুট এবং ১ কাঠা = ৭২০ বর্গফুট (প্রায় ১.৬৫ শতাংশ)।'
      }
    ]
  },
  {
    id: 'speaking_partner',
    slug: 'speaking-partner',
    tab: 'helpers',
    sub: 'speaking_partner',
    labelEn: 'AI Speaking Partner',
    labelBn: 'এআই স্পিকিং পার্টনার',
    href: '/tools/speaking-partner',
    seoTitleEn: 'Free AI English Speaking Partner — Practice Spoken English Without Shyness',
    seoTitleBn: 'ফ্রি এআই ইংরেজি স্পিকিং পার্টনার — জড়তা ছাড়াই ইংরেজিতে কথা বলার প্র্যাকটিস',
    seoDescEn:
      'Judgment-free AI English speaking partner for shy learners and Bangladeshi job seekers. Practice daily talk, job interviews, IELTS speaking & office calls via mic or text with Bangla hints.',
    seoDescBn:
      'মানুষের সামনে কথা বলার ভয় বা জড়তা ছাড়াই ইংরেজিতে কথা বলার প্র্যাকটিস করুন। দৈনন্দিন কথোপকথন, চাকরির ইন্টারভিউ ও IELTS স্পিকিং প্র্যাকটিসের পাশাপাশি থাকছে সহজ বাংলা অর্থ ও ভয়েস ফিডব্যাক।',
    keywords: [
      'ai english speaking partner free',
      'spoken english practice bangladesh',
      'english speaking practice without human',
      'ielts speaking partner ai online',
      'ielts cue card speaking practice',
      'it job interview english practice',
      'bangla to english speaking practice',
      'ইংরেজি কথা বলার প্র্যাকটিস এআই',
      'ফ্রি স্পিকিং পার্টনার বাংলাদেশ'
    ],
    stepsEn: [
      'Choose a practice scenario (Daily Talk, Job & IT Interview, IELTS Speaking, or Office Call) and your comfort level.',
      'Tap the microphone to speak naturally (or type if you prefer), and listen to your AI partner reply in clear English.',
      'Use "Bangla Rescue" anytime to understand a sentence, and tap "Finish & Get Feedback" for a gentle summary.'
    ],
    stepsBn: [
      'প্র্যাকটিস বিষয় (দৈনন্দিন কথা, চাকরি/আইটি ইন্টারভিউ, IELTS বা অফিস কল) এবং আপনার লেভেল বেছে নিন।',
      'মাইক্রোফোন বাটনে ট্যাপ করে নির্ভয়ে ইংরেজিতে বলুন (অথবা নিচে টাইপ করুন), এবং এআই পার্টনারের উত্তর শুনুন।',
      'কোনো বাক্য বুঝতে অসুবিধা হলে "বাংলায় অর্থ দেখুন" বাটনে ক্লিক করুন এবং শেষে ফিডব্যাক দেখে নিন।'
    ],
    faqs: [
      {
        qEn: 'Is this AI Speaking Partner free and private for shy learners?',
        aEn: 'Yes. You can practice spoken English 100% privately with an encouraging AI partner—no human audience, no judgment, and no recordings saved.',
        qBn: 'এখানে কি কারো সামনে কথা বলতে হয় নাকি সম্পূর্ণ প্রাইভেট?',
        aBn: 'এটি সম্পূর্ণ প্রাইভেট। কোনো মানুষের সামনে নয়, বরং ধৈর্যশীল এআই পার্টনারের সাথে একা একা জড়তা ছাড়াই প্র্যাকটিস করতে পারবেন এবং কোনো অডিও সংরক্ষণ করা হয় না।'
      },
      {
        qEn: 'Does it support Bangladeshi English accents and Bangla help?',
        aEn: 'Yes. You can switch between Live Browser Mic and Whisper AI speech recognition tuned for Bangladeshi English learners, plus one-click Bengali translations on every reply.',
        qBn: 'বাংলাদেশি উচ্চারণ কি বুঝতে পারবে এবং বাংলা সাহায্য আছে?',
        aBn: 'হ্যাঁ, Whisper AI ভয়েস মোড বাংলাদেশি উচ্চারণ সহজে বুঝতে পারে এবং প্রতিটি উত্তরে এক ক্লিকেই বাংলা অর্থ ও পরামর্শ দেখা যায়।'
      }
    ]
  },
  {
    id: 'resize',
    slug: 'bd-job-photo-resizer',
    tab: 'helpers',
    sub: 'resize',
    labelEn: '300x300 Job Photo Resizer',
    labelBn: 'চাকরির ছবি রিসাইজার (৩০০x৩০০)',
    href: '/tools/bd-job-photo-resizer',
    seoTitleEn: 'Free BD Govt Job Photo Resizer — 300x300 Photo & 300x80 Signature Maker',
    seoTitleBn: 'সরকারি চাকরির ছবি ও স্বাক্ষর রিসাইজার (300x300 ও 300x80 পিক্সেল)',
    seoDescEn:
      'Resize photos to exact 300x300px (Teletalk/BCS/Bank jobs under 100KB) and signatures to 300x80px (under 60KB) privately in your browser.',
    seoDescBn:
      'টেলিটক, বিসিএস ও ব্যাংক চাকরির আবেদনের জন্য ছবি 300x300 পিক্সেল ও স্বাক্ষর 300x80 পিক্সেল সাইজ করুন অনলাইনে অফলাইনে।',
    keywords: [
      'bd govt job photo resizer 300x300',
      'teletalk photo signature resizer 300x80',
      'bcs photo resize online free',
      'ntrca photo resizer 300x300',
      'bangladesh bank job photo size maker',
      'du gst admission photo resizer',
      'সরকারি চাকরির ছবি রিসাইজ ৩০০x৩০০'
    ],
    stepsEn: [
      'Upload your photo or signature image.',
      'Pick preset dimensions (300x300 Photo or 300x80 Signature).',
      'Download the resized file sized for Teletalk & BD job portals.'
    ],
    stepsBn: ['ছবি বা স্বাক্ষর আপলোড করুন।', '300x300 ছবি বা 300x80 স্বাক্ষর অপশন বেছে নিন।', 'রিসাইজ করা ছবি ডাউনলোড করুন।'],
    faqs: [
      {
        qEn: 'Does this meet Teletalk & BCS online application requirements?',
        aEn: 'Yes. It outputs exact 300x300px photos and 300x80px signatures formatted for Bangladesh govt and bank portals.',
        qBn: 'এটি কি টেলিটক ও বিসিএস আবেদনের নিয়ম অনুযায়ী কাজ করে?',
        aBn: 'হ্যাঁ, এটি সরাসরি টেলিটক, বিসিএস ও সরকারি চাকরির নির্ধারিত 300x300 এবং 300x80 মাপ তৈরি করে।'
      }
    ]
  },
  {
    id: 'phishing',
    slug: 'phishing-email-detector',
    tab: 'security',
    sub: 'phishing',
    labelEn: 'Phishing Email Detector',
    labelBn: 'ফিশিং ইমেইল ডিটেক্টর',
    href: '/tools/phishing-email-detector',
    seoTitleEn: 'Free Phishing Email & Header Detector — Check SPF, DKIM, DMARC & Malicious Links',
    seoTitleBn: 'ফ্রি ফিশিং ইমেইল ডিটেক্টর — জাল ইমেইল, লিংক ও স্পুফিং পরীক্ষা করুন',
    seoDescEn:
      'Analyze suspicious emails, .eml files, and raw headers 100% locally in your browser. Detects SPF/DKIM/DMARC failures, Reply-To spoofing, punycode lookalike URLs, brand impersonation, and phishing risk score.',
    seoDescBn:
      'সন্দেহজনক ইমেইল, হেডার বা .eml ফাইল সার্ভারে আপলোড ছাড়াই ব্রাউজার থেকে পরীক্ষা করুন। SPF/DKIM/DMARC ব্যর্থতা, জাল লিংক ও ফিশিং ঝুঁকি স্কোর দেখুন।',
    keywords: [
      'phishing email detector free',
      'check suspicious email online',
      'email header analyzer spf dkim dmarc',
      'detect spoofed email free',
      'ফিশিং ইমেইল চেকার',
      'ইমেইল হেডার বিশ্লেষণ'
    ],
    stepsEn: [
      'Paste raw email source ("Show original" in Gmail), suspicious email text, or upload an .eml file.',
      'Click Analyze Email for Phishing (100% local in your browser—zero data leaves your device).',
      'Review the 0–100 Risk Score, SPF/DKIM/DMARC status, Reply-To mismatches, and flagged URLs.'
    ],
    stepsBn: [
      'সন্দেহজনক ইমেইলের লেখা, মূল হেডার অথবা .eml ফাইল আপলোড করুন।',
      'Analyze Email বাটনে ক্লিক করুন (সব প্রসেসিং সম্পূর্ণ অফলাইনে ব্রাউজারেই হয়)।',
      '০–১০০ ঝুঁকি স্কোর, SPF/DKIM/DMARC অবস্থা এবং সন্দেহজনক লিংকের তালিকা দেখুন।'
    ],
    faqs: [
      {
        qEn: 'Are my emails uploaded to a server when using this phishing detector?',
        aEn: 'No. All header parsing, SPF/DKIM/DMARC inspection, URL checks, and risk scoring run 100% offline inside your browser.',
        qBn: 'ইমেইল পরীক্ষা করার সময় কি তথ্য সার্ভারে পাঠানো হয়?',
        aBn: 'না। সম্পূর্ণ বিশ্লেষণ আপনার ব্রাউজারের ভেতরেই হয়, কোনো ইমেইল বা লিংক সার্ভারে পাঠানো হয় না।'
      },
      {
        qEn: 'How do I check full SPF, DKIM, and DMARC headers from Gmail or Outlook?',
        aEn: 'In Gmail, open the email, click the three-dot menu and choose "Show original", then copy or download the .eml file and paste or upload it here.',
        qBn: 'Gmail বা Outlook থেকে সম্পূর্ণ ইমেইল হেডার কীভাবে বের করবো?',
        aBn: 'Gmail-এ ইমেইল খুলে ডানদিকের ৩-ডট মেনু থেকে "Show original" নির্বাচন করে কপি বা .eml ডাউনলোড করে এখানে দিন।'
      }
    ]
  },
  {
    id: 'ssl',
    slug: 'ssl-certificate-inspector',
    tab: 'security',
    sub: 'ssl',
    labelEn: 'SSL/TLS Inspector',
    labelBn: 'SSL/TLS সার্টিফিকেট চেকার',
    href: '/tools/ssl-certificate-inspector',
    seoTitleEn: 'Free SSL/TLS Certificate Inspector — Check Expiry, Issuer & PEM Chain',
    seoTitleBn: 'ফ্রি SSL/TLS সার্টিফিকেট চেকার — মেয়াদ ও ইস্যুয়ার যাচাই করুন',
    seoDescEn:
      'Inspect live HTTPS SSL/TLS certificate expiry dates, issuer chain, subject alt names, or decode local PEM certificates offline.',
    seoDescBn: 'যেকোনো ডোমেইনের SSL/TLS সার্টিফিকেটের মেয়াদ, ইস্যুয়ার ও চেইন বা অফলাইন PEM ফাইল পরীক্ষা করুন।',
    keywords: ['ssl certificate checker online free', 'tls inspector pem decoder', 'SSL সার্টিফিকেট চেকার'],
    stepsEn: ['Enter any domain (e.g., ranatoolbox.com) or paste a PEM cert.', 'Click Fetch SSL Certificate.', 'Review expiry countdown, issuer, and subject details.'],
    stepsBn: ['ডোমেইন নাম লিখুন অথবা PEM সার্টিফিকেট পেস্ট করুন।', 'Fetch SSL বাটনে ক্লিক করুন।', 'মেয়াদ ও বিস্তারিত তথ্য দেখুন।'],
    faqs: [
      {
        qEn: 'Can I decode a local .pem certificate without sending it to a server?',
        aEn: 'Yes. Use Decode Local PEM to inspect certificate dates and CN offline inside your browser.',
        qBn: 'সার্ভারে না পাঠিয়ে কি অফলাইন PEM সার্টিফিকেট পড়া যাবে?',
        aBn: 'হ্যাঁ, Decode Local PEM ব্যবহার করে ব্রাউজারেই অফলাইনে দেখা যায়।'
      }
    ]
  },
  {
    id: 'dns',
    slug: 'dns-lookup-diagnostics',
    tab: 'security',
    sub: 'dns',
    labelEn: 'DNS Diagnostics',
    labelBn: 'DNS রেকর্ড লুকআপ',
    href: '/tools/dns-lookup-diagnostics',
    seoTitleEn: 'Free DNS Record Lookup Tool — Inspect A, AAAA, MX, TXT, SPF & DMARC',
    seoTitleBn: 'ফ্রি DNS রেকর্ড চেকার — A, AAAA, MX, TXT, SPF ও NS দেখুন',
    seoDescEn:
      'Query live DNS records (A, AAAA, MX, TXT, NS) via encrypted DNS-over-HTTPS to debug mail delivery, SPF/DMARC, and domain routing.',
    seoDescBn: 'ডোমেইনের A, AAAA, MX, TXT ও NS রেকর্ড যাচাই করে ইমেইল SPF/DMARC ও DNS সমস্যা সমাধান করুন।',
    keywords: ['dns record lookup free', 'check mx spf txt records online', 'DNS চেকার টুল'],
    stepsEn: ['Enter a domain name.', 'Run DNS Query.', 'Inspect A, AAAA, MX, TXT, and NS records.'],
    stepsBn: ['ডোমেইন নাম লিখুন।', 'DNS Query চালান।', 'সকল রেকর্ড ফলাফল দেখুন।'],
    faqs: [
      {
        qEn: 'Can I check SPF and DMARC TXT records with this DNS tool?',
        aEn: 'Yes, query any domain and check the TXT section for v=spf1 and _dmarc records.',
        qBn: 'এই টুল দিয়ে কি SPF বা TXT রেকর্ড দেখা যায়?',
        aBn: 'হ্যাঁ, যেকোনো ডোমেইনের TXT ও MX রেকর্ড সরাসরি দেখা যায়।'
      }
    ]
  },
  {
    id: 'ping',
    slug: 'ping-latency-monitor',
    tab: 'security',
    sub: 'ping',
    labelEn: 'Ping Monitor',
    labelBn: 'পিং ও ল্যাটেন্সি মনিটর',
    href: '/tools/ping-latency-monitor',
    seoTitleEn: 'Free Online TCP Ping & Latency Monitor — Check Host & Port Availability',
    seoTitleBn: 'ফ্রি অনলাইন পিং ও ল্যাটেন্সি মনিটর — সার্ভার ও পোর্ট চেক',
    seoDescEn:
      'Monitor real-time TCP host/port reachability and round-trip latency in milliseconds for servers, firewalls, and web endpoints.',
    seoDescBn: 'যেকোনো সার্ভার, আইপি বা ওয়েবসাইটের পোর্ট অ্যাভেইলেবিলিটি ও ল্যাটেন্সি রিয়েল-টাইমে পরীক্ষা করুন।',
    keywords: ['online tcp ping monitor', 'check port reachability latency', 'অনলাইন পিং চেকার'],
    stepsEn: ['Enter target hostname or IP and port (e.g., 443).', 'Start Ping Probe.', 'Watch live latency and reachability telemetry.'],
    stepsBn: ['হোস্টনেম/IP এবং পোর্ট নম্বর দিন।', 'পিং শুরু করুন।', 'রিয়েল-টাইম ল্যাটেন্সি দেখুন।'],
    faqs: [
      {
        qEn: 'Does this check specific TCP ports like 443, 80, or 22?',
        aEn: 'Yes, enter any hostname or IP along with a custom port number to test TCP reachability.',
        qBn: 'এতে কি নির্দিষ্ট পোর্ট (যেমন ৪৪৩, ৮০) চেক করা যায়?',
        aBn: 'হ্যাঁ, যেকোনো পোর্ট নম্বর দিয়ে কানেক্টিভিটি পরীক্ষা করা যায়।'
      }
    ]
  },
  {
    id: 'ip',
    slug: 'ip-address-lookup',
    tab: 'security',
    sub: 'ip',
    labelEn: 'IP Lookup',
    labelBn: 'IP ঠিকানা লুকআপ',
    href: '/tools/ip-address-lookup',
    seoTitleEn: 'Free Public IP & ASN Geolocation Lookup Tool',
    seoTitleBn: 'ফ্রি IP ঠিকানা ও লোকেশন লুকআপ টুল',
    seoDescEn:
      'Check your current public IPv4/IPv6 address or inspect ISP, ASN, organization, and geolocation for any IP address.',
    seoDescBn: 'আপনার নিজের পাবলিক IP কিংবা যেকোনো IP-এর লোকেশন, ISP এবং ASN তথ্য দেখুন।',
    keywords: ['what is my ip address lookup', 'ip asn geolocation tool', 'আইপি চেকার বাংলাদেশ'],
    stepsEn: ['Leave blank for your own IP or enter any IP address.', 'Click Query.', 'View ISP, ASN, city, and country details.'],
    stepsBn: ['খালি রাখুন বা যেকোনো IP লিখুন।', 'Query ক্লিক করুন।', 'বিস্তারিত তথ্য দেখুন।'],
    faqs: [
      {
        qEn: 'How do I check my own public IP address?',
        aEn: 'Leave the input field empty and click Query to see your current public IP and ISP.',
        qBn: 'আমার নিজের পাবলিক IP কীভাবে দেখব?',
        aBn: 'ইনপুট ঘর খালি রেখে Query বাটনে ক্লিক করলেই আপনার পাবলিক IP দেখাবে।'
      }
    ]
  },
  {
    id: 'pwd',
    slug: 'strong-password-generator',
    tab: 'security',
    sub: 'pwd',
    labelEn: 'Password Generator',
    labelBn: 'পাসওয়ার্ড জেনারেটর',
    href: '/tools/strong-password-generator',
    seoTitleEn: 'Free Cryptographic Password Generator — Offline Secure Passwords',
    seoTitleBn: 'ফ্রি শক্তিশালী পাসওয়ার্ড জেনারেটর — অফলাইন সিকিউর টুল',
    seoDescEn:
      'Generate cryptographically strong, customizable random passwords directly in browser memory using Web Crypto API.',
    seoDescBn: 'ব্রাউজারের ভেতরেই সম্পূর্ণ অফলাইনে শক্তিশালী ও নিরাপদ পাসওয়ার্ড তৈরি করুন।',
    keywords: ['strong random password generator offline', 'crypto password generator', 'শক্তিশালী পাসওয়ার্ড জেনারেটর'],
    stepsEn: ['Choose desired length and character sets.', 'Click Generate Password.', 'Copy immediately with zero network transmission.'],
    stepsBn: ['দৈর্ঘ্য ও ক্যারেক্টার অপশন বেছে নিন।', 'জেনারেট ক্লিক করুন।', 'এক ক্লিকে কপি করুন।'],
    faqs: [
      {
        qEn: 'Are generated passwords sent over the internet?',
        aEn: 'No. Passwords are created client-side in browser memory using crypto randomness.',
        qBn: 'তৈরি হওয়া পাসওয়ার্ড কি ইন্টারনেটে পাঠানো হয়?',
        aBn: 'না, সম্পূর্ণ ব্রাউজার মেমোরিতেই তৈরি হয়।'
      }
    ]
  },
  {
    id: 'hash',
    slug: 'sha-hash-generator',
    tab: 'security',
    sub: 'hash',
    labelEn: 'Hash Generator',
    labelBn: 'SHA হ্যাশ জেনারেটর',
    href: '/tools/sha-hash-generator',
    seoTitleEn: 'Free SHA-1, SHA-256 & SHA-512 Hash Generator Offline',
    seoTitleBn: 'ফ্রি SHA-256 ও SHA-512 হ্যাশ জেনারেটর',
    seoDescEn: 'Compute SHA-1, SHA-256, and SHA-512 cryptographic digests locally in browser using Web Crypto.',
    seoDescBn: 'ব্রাউজারেই অফলাইনে SHA-1, SHA-256 ও SHA-512 হ্যাশ তৈরি করুন।',
    keywords: ['sha256 hash generator online offline', 'sha512 checksum generator', 'হ্যাশ জেনারেটর'],
    stepsEn: ['Enter text to hash.', 'Select SHA-256 / SHA-512 algorithm.', 'Generate and copy the hex digest.'],
    stepsBn: ['টেক্সট লিখুন।', 'SHA অ্যালগরিদম বেছে নিন।', 'হ্যাশ তৈরি করে কপি করুন।'],
    faqs: [
      {
        qEn: 'Which hash algorithms are supported?',
        aEn: 'SHA-1, SHA-256, and SHA-512 via native browser Web Crypto.',
        qBn: 'কোন কোন হ্যাশ অ্যালগরিদম সমর্থিত?',
        aBn: 'SHA-1, SHA-256 এবং SHA-512 সরাসরি ব্রাউজারে সমর্থিত।'
      }
    ]
  },
  {
    id: 'cipher',
    slug: 'caesar-rot13-cipher',
    tab: 'security',
    sub: 'cipher',
    labelEn: 'Text Cipher',
    labelBn: 'টেক্সট সাইফার',
    href: '/tools/caesar-rot13-cipher',
    seoTitleEn: 'Free ROT13 & Caesar Cipher Encoder / Decoder',
    seoTitleBn: 'ফ্রি ROT13 ও সিজার সাইফার কনভার্টার',
    seoDescEn: 'Encrypt and decrypt text using ROT13 or custom Caesar shift ciphers offline in browser.',
    seoDescBn: 'অফলাইনে ROT13 ও সিজার সাইফার দিয়ে টেক্সট এনক্রিপ্ট ও ডিক্রিপ্ট করুন।',
    keywords: ['rot13 caesar cipher tool', 'caesar cipher decoder online'],
    stepsEn: ['Enter plaintext or ciphertext.', 'Set shift value.', 'Encrypt or decrypt instantly.'],
    stepsBn: ['টেক্সট লিখুন।', 'শিফট মান দিন।', 'এনক্রিপ্ট বা ডিক্রিপ্ট করুন।'],
    faqs: [
      {
        qEn: 'Is ROT13 reversible?',
        aEn: 'Yes, applying ROT13 twice restores the original text.',
        qBn: 'ROT13 কি পুনরায় আসল লেখায় ফিরিয়ে আনা যায়?',
        aBn: 'হ্যাঁ, একই অ্যালগরিদম পুনরায় চালালে মূল লেখা ফিরে আসে।'
      }
    ]
  },
  {
    id: 'emi',
    slug: 'emi-loan-calculator',
    tab: 'math',
    sub: 'emi',
    labelEn: 'EMI / Loan Calculator',
    labelBn: 'লোন EMI ক্যালকুলেটর',
    href: '/tools/emi-loan-calculator',
    seoTitleEn: 'Free Bank Loan EMI Calculator Bangladesh (BRAC, City, DBBL, Custom Rate)',
    seoTitleBn: 'ব্যাংক লোন ও কিস্তি (EMI) ক্যালকুলেটর বাংলাদেশ',
    seoDescEn:
      'Calculate monthly loan EMI, total interest, and repayment breakdown for Bangladeshi banks (BRAC Bank, City Bank, DBBL, EBL, Islami Bank) or custom rates.',
    seoDescBn:
      'বাংলাদেশের বিভিন্ন ব্যাংক (ব্র্যাক, সিটি, ডাচ-বাংলা, ইবিএল) বা কাস্টম সুদের হারে মাসিক কিস্তি (EMI) ও মোট সুদ হিসাব করুন।',
    keywords: [
      'bangladesh bank loan emi calculator',
      'brac bank home loan emi calculator',
      'city bank personal loan emi calculator',
      'dbbl car loan emi calculator',
      'ebl sme loan emi calculator',
      'ব্যাংক লোন কিস্তি ক্যালকুলেটর'
    ],
    stepsEn: ['Select a bank preset or custom rate.', 'Enter principal amount and tenure in months.', 'Click Calculate to view monthly EMI and total interest.'],
    stepsBn: ['ব্যাংক বা কাস্টম রেট বেছে নিন।', 'ঋণের পরিমাণ ও সময়কাল (মাস) দিন।', 'মাসিক কিস্তি ও মোট সুদের হিসাব দেখুন।'],
    faqs: [
      {
        qEn: 'Can I enter a custom interest rate?',
        aEn: 'Yes. Select Other (Custom Rate) to enter any annual interest percentage.',
        qBn: 'আমি কি নিজের মতো সুদের হার (Interest Rate) বসাতে পারব?',
        aBn: 'হ্যাঁ, Other (Custom Rate) নির্বাচন করে যেকোনো সুদের হার দিতে পারবেন।'
      }
    ]
  },
  {
    id: 'gpa',
    slug: 'gpa-cgpa-calculator',
    tab: 'math',
    sub: 'gpa',
    labelEn: 'GPA / CGPA Calculator',
    labelBn: 'GPA ও CGPA ক্যালকুলেটর',
    href: '/tools/gpa-cgpa-calculator',
    seoTitleEn: 'Free SSC, HSC GPA & University CGPA Calculator Bangladesh',
    seoTitleBn: 'ফ্রি SSC, HSC GPA এবং বিশ্ববিদ্যালয় CGPA ক্যালকুলেটর',
    seoDescEn: 'Calculate accurate SSC/HSC GPA (out of 5.0) or University CGPA (out of 4.0) with weighted credits offline.',
    seoDescBn: 'সহজেই SSC/HSC GPA (৫.০০ স্কেল) এবং বিশ্ববিদ্যালয়ের CGPA (৪.০০ স্কেল) হিসাব করুন।',
    keywords: ['ssc hsc gpa calculator bd', 'university cgpa calculator 4.0', 'সিজিপিএ ক্যালকুলেটর'],
    stepsEn: ['Select GPA or CGPA mode.', 'Add your subjects/courses with grades and credits.', 'View your exact GPA/CGPA immediately.'],
    stepsBn: ['GPA বা CGPA মোড বেছে নিন।', 'বিষয় ও গ্রেড/ক্রেডিট যোগ করুন।', 'তাৎক্ষণিক ফলাফল দেখুন।'],
    faqs: [
      {
        qEn: 'Does it support both 5.0 (SSC/HSC) and 4.0 (University) scales?',
        aEn: 'Yes, both 5.0 and 4.0 grading scales are supported.',
        qBn: 'এতে কি ৫.০০ এবং ৪.০০ উভয় স্কেল সমর্থিত?',
        aBn: 'হ্যাঁ, উভয় গ্রেডিং স্কেলেই হিসাব করা যায়।'
      }
    ]
  },
  {
    id: 'age',
    slug: 'age-calculator-bd-jobs',
    tab: 'math',
    sub: 'age',
    labelEn: 'Age Calculator',
    labelBn: 'চাকরির বয়স ক্যালকুলেটর',
    href: '/tools/age-calculator-bd-jobs',
    seoTitleEn: 'Free Exact Age Calculator — Check Age on Job Circular Date (Years/Months/Days)',
    seoTitleBn: 'ফ্রি সঠিক বয়স ক্যালকুলেটর — সরকারি চাকরির আবেদনের বয়স হিসাব',
    seoDescEn: 'Calculate exact age in years, months, and days against any target circular cutoff date for BCS and Bangladesh government job applications.',
    seoDescBn: 'যেকোনো চাকরির বিজ্ঞপ্তির নির্ধারিত তারিখ অনুযায়ী বছর, মাস ও দিন হিসেবে সঠিক বয়স বের করুন।',
    keywords: ['exact age calculator job circular', 'govt job age calculator bd', 'চাকরির বয়স হিসাব ক্যালকুলেটর'],
    stepsEn: ['Enter Date of Birth.', 'Select the target circular date.', 'Get exact Years, Months, and Days.'],
    stepsBn: ['জন্ম তারিখ দিন।', 'বিজ্ঞপ্তির নির্ধারিত তারিখ নির্বাচন করুন।', 'সঠিক বছর, মাস ও দিন দেখুন।'],
    faqs: [
      {
        qEn: 'Can I calculate my age for a past or future job circular cutoff date?',
        aEn: 'Yes, customize the Target Date field to any cutoff date.',
        qBn: 'চাকরির বিজ্ঞপ্তির নির্দিষ্ট তারিখের ভিত্তিতে কি বয়স হিসাব করা যাবে?',
        aBn: 'হ্যাঁ, টার্গেট তারিখ পরিবর্তন করে যেকোনো দিনের বয়স হিসাব করা যায়।'
      }
    ]
  },
  {
    id: 'pct',
    slug: 'percentage-calculator',
    tab: 'math',
    sub: 'pct',
    labelEn: 'Percentage Calculator',
    labelBn: 'শতাংশ হিসাব',
    href: '/tools/percentage-calculator',
    seoTitleEn: 'Free Percentage & Profit Margin Calculator Online',
    seoTitleBn: 'ফ্রি শতাংশ (Percentage) ও লাভ-ক্ষতি ক্যালকুলেটর',
    seoDescEn: 'Calculate percentages, percentage increase/decrease, discounts, and business margins cleanly offline.',
    seoDescBn: 'সহজেই শতকরা হার, ডিসকাউন্ট এবং ব্যবসার লাভ-ক্ষতি হিসাব করুন।',
    keywords: ['percentage calculator free', 'discount margin calculator', 'শতকরা হিসাব ক্যালকুলেটর'],
    stepsEn: ['Choose percentage mode.', 'Enter values.', 'View exact result immediately.'],
    stepsBn: ['মোড বেছে নিন।', 'সংখ্যা লিখুন।', 'তাৎক্ষণিক ফলাফল দেখুন।'],
    faqs: [
      {
        qEn: 'Does it calculate both discounts and percentage changes?',
        aEn: 'Yes, it supports quick percentage calculations for discounts, markups, and ratios.',
        qBn: 'এতে কি ডিসকাউন্ট এবং শতকরা পরিবর্তন উভয়ই হিসাব করা যায়?',
        aBn: 'হ্যাঁ, ডিসকাউন্ট ও শতকরা বৃদ্ধি/হ্রাস সহজেই হিসাব করা যায়।'
      }
    ]
  },
  {
    id: 'sci_calc',
    slug: 'scientific-calculator',
    tab: 'math',
    sub: 'sci_calc',
    labelEn: 'Scientific Calculator',
    labelBn: 'সায়েন্টিফিক ক্যালকুলেটর',
    href: '/tools/scientific-calculator',
    seoTitleEn: 'Free Online Scientific Calculator (Trigonometry, Logs, DEG/RAD, Memory)',
    seoTitleBn: 'ফ্রি অনলাইন সায়েন্টিফিক ক্যালকুলেটর (sin, cos, log, DEG/RAD)',
    seoDescEn: 'Browser-based scientific calculator supporting trigonometry, logarithms, powers, DEG/RAD modes, and memory registers.',
    seoDescBn: 'ত্রিকোণমিতি, লগারিদম, পাওয়ার এবং DEG/RAD মোডসহ সম্পূর্ণ ফ্রি সায়েন্টিফিক ক্যালকুলেটর।',
    keywords: ['online scientific calculator free', 'deg rad sin cos calculator', 'সায়েন্টিফিক ক্যালকুলেটর'],
    stepsEn: ['Choose DEG or RAD mode.', 'Type or tap expressions.', 'Compute exact scientific values.'],
    stepsBn: ['DEG বা RAD বেছে নিন।', 'সমীকরণ লিখুন।', 'ফলাফল দেখুন।'],
    faqs: [
      {
        qEn: 'Does it support DEG and RAD angle modes?',
        aEn: 'Yes, toggle between DEG and RAD at the top of the keypad.',
        qBn: 'এতে কি DEG এবং RAD উভয় মোড আছে?',
        aBn: 'হ্যাঁ, এক ক্লিকে DEG এবং RAD পরিবর্তন করা যায়।'
      }
    ]
  },
  {
    id: 'json',
    slug: 'json-formatter-validator',
    tab: 'dev_tools',
    sub: 'json',
    labelEn: 'JSON Formatter',
    labelBn: 'JSON ফরম্যাটার ও ভ্যালিডেটর',
    href: '/tools/json-formatter-validator',
    seoTitleEn: 'Free Offline JSON Formatter, Beautifier & Validator (Zero Upload)',
    seoTitleBn: 'ফ্রি অফলাইন JSON ফরম্যাটার ও ভ্যালিডেটর',
    seoDescEn: 'Format, minify, and validate JSON payloads locally in your browser without exposing API tokens or sensitive data.',
    seoDescBn: 'কোনো API বা সংবেদনশীল ডেটা সার্ভারে না পাঠিয়েই ব্রাউজারে JSON ফরম্যাট ও যাচাই করুন।',
    keywords: ['json formatter offline no upload', 'json validator beautifier free', 'JSON ফরম্যাটার'],
    stepsEn: ['Paste raw JSON text.', 'Click Format or Minify.', 'Copy clean syntax-checked JSON.'],
    stepsBn: ['JSON পেস্ট করুন।', 'Format বা Minify ক্লিক করুন।', 'কপি করুন।'],
    faqs: [
      {
        qEn: 'Is it safe to paste production config or API responses here?',
        aEn: 'Yes, JSON parsing runs 100% inside your local browser with zero server logging.',
        qBn: 'এখানে প্রোডাকশন JSON ডেটা পেস্ট করা কি নিরাপদ?',
        aBn: 'হ্যাঁ, সম্পূর্ণ অফলাইনে ব্রাউজারেই প্রসেস হয়।'
      }
    ]
  },
  {
    id: 'qr',
    slug: 'qr-code-generator',
    tab: 'dev_tools',
    sub: 'qr',
    labelEn: 'QR Generator',
    labelBn: 'QR কোড জেনারেটর',
    href: '/tools/qr-code-generator',
    seoTitleEn: 'Free Offline QR Code Generator — Download High-Res PNG Without Expiry',
    seoTitleBn: 'ফ্রি QR কোড জেনারেটর — কোনো মেয়াদ বা জলছাপ ছাড়াই ডাউনলোড করুন',
    seoDescEn: 'Create permanent, static QR codes for URLs, Wi-Fi, vCards, or text offline and download PNG with zero tracking.',
    seoDescBn: 'যেকোনো লিংক বা টেক্সটের স্থায়ী QR কোড তৈরি ও ডাউনলোড করুন কোনো ট্র্যাকিং ছাড়াই।',
    keywords: ['free static qr code generator png', 'qr code maker no expiry', 'কিউআর কোড জেনারেটর'],
    stepsEn: ['Enter any URL or text.', 'Customize size if needed.', 'Download the static PNG QR code.'],
    stepsBn: ['লিংক বা টেক্সট লিখুন।', 'QR কোড তৈরি করুন।', 'PNG ছবি ডাউনলোড করুন।'],
    faqs: [
      {
        qEn: 'Do generated QR codes ever expire?',
        aEn: 'No. They encode your URL or text directly, so they work forever with no redirect server.',
        qBn: 'তৈরি হওয়া QR কোডের মেয়াদ কি কখনো শেষ হয়?',
        aBn: 'না, এগুলো স্ট্যাটিক QR কোড তাই কখনো মেয়াদ শেষ হয় না।'
      }
    ]
  },
  {
    id: 'base64',
    slug: 'base64-encoder-decoder',
    tab: 'dev_tools',
    sub: 'base64',
    labelEn: 'Base64 Encoder',
    labelBn: 'Base64 এনকোডার ও ডিকোডার',
    href: '/tools/base64-encoder-decoder',
    seoTitleEn: 'Free Offline Base64 Encoder & Decoder (UTF-8 & Bangla Safe)',
    seoTitleBn: 'ফ্রি অফলাইন Base64 এনকোডার ও ডিকোডার',
    seoDescEn: 'Encode and decode Base64 strings with full UTF-8 and Bengali character support locally inside your browser.',
    seoDescBn: 'বাংলা ও ইউনিকোডসহ Base64 এনকোড ও ডিকোড করুন অফলাইনে।',
    keywords: ['base64 encoder decoder utf8 offline', 'decode base64 string local', 'Base64 কনভার্টার'],
    stepsEn: ['Paste plain text or Base64 string.', 'Click Encode or Decode.', 'Copy result.'],
    stepsBn: ['টেক্সট বা Base64 পেস্ট করুন।', 'Encode বা Decode ক্লিক করুন।', 'কপি করুন।'],
    faqs: [
      {
        qEn: 'Does it support UTF-8 and non-English characters like Bengali?',
        aEn: 'Yes, it uses UTF-8 safe encoding/decoding.',
        qBn: 'এতে কি বাংলা অক্ষর সঠিকভাবে Base64 হয়?',
        aBn: 'হ্যাঁ, সম্পূর্ণ UTF-8 সমর্থিত।'
      }
    ]
  },
  {
    id: 'diff',
    slug: 'text-diff-checker',
    tab: 'dev_tools',
    sub: 'diff',
    labelEn: 'Diff Checker',
    labelBn: 'টেক্সট ডিফ চেকার',
    href: '/tools/text-diff-checker',
    seoTitleEn: 'Free Offline Text & Code Diff Checker — Compare Configs Safely',
    seoTitleBn: 'ফ্রি অফলাইন টেক্সট ও কোড ডিফ চেকার — দুটি ফাইলের পার্থক্য দেখুন',
    seoDescEn: 'Compare two blocks of text, code, or config files side-by-side in your browser to highlight additions and removals.',
    seoDescBn: 'সার্ভারে আপলোড না করেই ব্রাউজার থেকে দুটি কোড বা টেক্সটের পার্থক্য দেখুন।',
    keywords: ['text diff checker offline', 'compare two files online private', 'টেক্সট পার্থক্য দেখার টুল'],
    stepsEn: ['Paste original text and modified text.', 'Run comparison.', 'Review highlighted differences.'],
    stepsBn: ['মূল ও পরিবর্তিত টেক্সট পেস্ট করুন।', 'তুলনা করুন।', 'পার্থক্য দেখুন।'],
    faqs: [
      {
        qEn: 'Can I compare sensitive firewall configs or .env snippets?',
        aEn: 'Yes, nothing leaves your local browser tab.',
        qBn: 'গোপন কনফিগারেশন বা কোড তুলনা করা কি নিরাপদ?',
        aBn: 'হ্যাঁ, সবকিছু আপনার ডিভাইসেই প্রসেস হয়।'
      }
    ]
  },
  {
    id: 'color',
    slug: 'color-picker-converter',
    tab: 'dev_tools',
    sub: 'color',
    labelEn: 'Color Picker',
    labelBn: 'কালার পিকার',
    href: '/tools/color-picker-converter',
    seoTitleEn: 'Free HEX, RGB & HSL Color Picker & Converter',
    seoTitleBn: 'ফ্রি HEX, RGB ও HSL কালার পিকার',
    seoDescEn: 'Pick colors interactively and convert between HEX, RGB, and HSL CSS values in one click.',
    seoDescBn: 'সহজেই HEX, RGB ও HSL কালার কোড রূপান্তর ও কপি করুন।',
    keywords: ['hex to rgb hsl color picker', 'css color converter online'],
    stepsEn: ['Choose a color visually or enter a HEX code.', 'Copy HEX, RGB, or HSL format.'],
    stepsBn: ['পছন্দের রঙ বেছে নিন।', 'HEX, RGB বা HSL কোড কপি করুন।'],
    faqs: [
      {
        qEn: 'Which CSS formats can I copy?',
        aEn: 'HEX, RGB, and HSL values are generated automatically.',
        qBn: 'কোন কোন কালার ফরম্যাট কপি করা যাবে?',
        aBn: 'HEX, RGB ও HSL ফরম্যাট কপি করা যায়।'
      }
    ]
  },
  {
    id: 'lorem',
    slug: 'lorem-ipsum-generator',
    tab: 'dev_tools',
    sub: 'lorem',
    labelEn: 'Lorem Ipsum',
    labelBn: 'লরেম ইপসাম',
    href: '/tools/lorem-ipsum-generator',
    seoTitleEn: 'Free Lorem Ipsum Placeholder Text Generator',
    seoTitleBn: 'ফ্রি Lorem Ipsum ডামি টেক্সট জেনারেটর',
    seoDescEn: 'Generate clean placeholder paragraphs for web design, mockups, and typography testing offline.',
    seoDescBn: 'ওয়েব ডিজাইন ও মকআপের জন্য তাৎক্ষণিক প্লেসহোল্ডার টেক্সট তৈরি করুন।',
    keywords: ['lorem ipsum generator paragraphs', 'dummy text generator online'],
    stepsEn: ['Select number of paragraphs.', 'Generate and copy text.'],
    stepsBn: ['প্যারাগ্রাফ সংখ্যা দিন।', 'তৈরি করে কপি করুন।'],
    faqs: [
      {
        qEn: 'Can I choose the paragraph count?',
        aEn: 'Yes, generate the exact number of paragraphs you need.',
        qBn: 'প্যারাগ্রাফ সংখ্যা কি কাস্টমাইজ করা যায়?',
        aBn: 'হ্যাঁ, প্রয়োজনমতো প্যারাগ্রাফ তৈরি করা যায়।'
      }
    ]
  },
  {
    id: 'yt',
    slug: 'youtube-thumbnail-grabber',
    tab: 'helpers',
    sub: 'yt',
    labelEn: 'YT Thumbnail Grabber',
    labelBn: 'ইউটিউব থাম্বনেইল ডাউনলোডার',
    href: '/tools/youtube-thumbnail-grabber',
    seoTitleEn: 'Free YouTube Thumbnail Downloader (HD 1280x720, SD & HQ)',
    seoTitleBn: 'ফ্রি ইউটিউব থাম্বনেইল ডাউনলোডার (HD ও সব সাইজ)',
    seoDescEn: 'Download high-resolution HD, SD, and HQ thumbnail images from any YouTube video URL in seconds.',
    seoDescBn: 'যেকোনো ইউটিউব ভিডিও লিংক থেকে HD থাম্বনেইল ছবি ডাউনলোড করুন সহজেই।',
    keywords: ['youtube thumbnail downloader hd', 'grab yt thumbnail image free', 'ইউটিউব থাম্বনেইল ডাউনলোডার'],
    stepsEn: ['Paste a YouTube video URL.', 'Click Get Thumbnails.', 'Save HD (1280x720) or SD image.'],
    stepsBn: ['ইউটিউব ভিডিও লিংক দিন।', 'Get Thumbnails ক্লিক করুন।', 'HD ছবি ডাউনলোড করুন।'],
    faqs: [
      {
        qEn: 'Which resolutions are available?',
        aEn: 'Maximum HD (1280x720), Standard, High, and Medium quality thumbnails.',
        qBn: 'কোন কোন রেজোলিউশনে থাম্বনেইল পাওয়া যাবে?',
        aBn: 'HD (1280x720) সহ সব প্রচলিত সাইজে ডাউনলোড করা যায়।'
      }
    ]
  },
  {
    id: 'video_dl',
    slug: 'video-downloader',
    tab: 'helpers',
    sub: 'video_dl',
    labelEn: 'Video Downloader',
    labelBn: 'ভিডিও ডাউনলোডার',
    href: '/tools/video-downloader',
    seoTitleEn: 'Online Video & Audio Link Extractor Utility',
    seoTitleBn: 'অনলাইন ভিডিও ও অডিও ডাউনলোডার টুল',
    seoDescEn: 'Extract MP4 video or MP3 audio streams from supported public URLs cleanly inside the Cyber Deck suite.',
    seoDescBn: 'সহজেই ভিডিও বা অডিও লিংক ডাউনলোড করার অনলাইন টুল।',
    keywords: ['online video downloader mp4 mp3', 'ভিডিও ডাউনলোডার টুল'],
    stepsEn: ['Paste the public video URL.', 'Select Video (MP4) or Audio (MP3).', 'Click Download Video.'],
    stepsBn: ['ভিডিও লিংক দিন।', 'MP4 বা MP3 বেছে নিন।', 'ডাউনলোড ক্লিক করুন।'],
    faqs: [
      {
        qEn: 'Can I extract MP3 audio only?',
        aEn: 'Yes, choose Audio (MP3) in the format dropdown before requesting.',
        qBn: 'শুধুমাত্র MP3 অডিও কি নেওয়া যাবে?',
        aBn: 'হ্যাঁ, ফরম্যাট থেকে অডিও নির্বাচন করা যাবে।'
      }
    ]
  },
  {
    id: 'word',
    slug: 'word-character-counter',
    tab: 'helpers',
    sub: 'word',
    labelEn: 'Word Counter',
    labelBn: 'ওয়ার্ড ও ক্যারেক্টার কাউন্টার',
    href: '/tools/word-character-counter',
    seoTitleEn: 'Free Word, Character, Sentence & Reading Time Counter (EN & বাংলা)',
    seoTitleBn: 'ফ্রি ওয়ার্ড, ক্যারেক্টার ও প্যারাগ্রাফ কাউন্টার',
    seoDescEn: 'Count exact words, characters (with/without spaces), lines, and reading time offline for English and Bengali text.',
    seoDescBn: 'ইংরেজি ও বাংলা লেখার শব্দ, অক্ষর এবং লাইনের সংখ্যা তাৎক্ষণিক হিসাব করুন।',
    keywords: ['word character counter bangla english', 'essay word count checker', 'শব্দ গণনা টুল'],
    stepsEn: ['Paste or type text.', 'View live word, character, and line counts instantly.'],
    stepsBn: ['টেক্সট লিখুন বা পেস্ট করুন।', 'তাৎক্ষণিক শব্দ ও অক্ষরের সংখ্যা দেখুন।'],
    faqs: [
      {
        qEn: 'Does it work accurately with Bengali words?',
        aEn: 'Yes, it counts both English and Bengali Unicode words cleanly.',
        qBn: 'এটি কি বাংলা শব্দ সঠিকভাবে গণনা করে?',
        aBn: 'হ্যাঁ, বাংলা ও ইংরেজি উভয় টেক্সট সঠিকভাবে গণনা করে।'
      }
    ]
  },
  {
    id: 'case',
    slug: 'text-case-converter',
    tab: 'helpers',
    sub: 'case',
    labelEn: 'Text Case Converter',
    labelBn: 'টেক্সট কেস কনভার্টার',
    href: '/tools/text-case-converter',
    seoTitleEn: 'Free Text Case Converter — UPPERCASE, lowercase, Title Case & Sentence Case',
    seoTitleBn: 'ফ্রি টেক্সট কেস কনভার্টার (UPPERCASE / lowercase / Title Case)',
    seoDescEn: 'Convert text instantly between UPPERCASE, lowercase, Title Case, and Sentence case in your browser.',
    seoDescBn: 'সহজেই ইংরেজি লেখাকে UPPERCASE, lowercase, Title Case বা Sentence case-এ পরিবর্তন করুন।',
    keywords: ['text case converter title case uppercase lowercase', 'টেক্সট কেস কনভার্টার'],
    stepsEn: ['Paste your text.', 'Click UPPERCASE, lowercase, Title Case, or Sentence case.', 'Copy result.'],
    stepsBn: ['টেক্সট পেস্ট করুন।', 'পছন্দের কেস বেছে নিন।', 'কপি করুন।'],
    faqs: [
      {
        qEn: 'Which case styles are supported?',
        aEn: 'UPPERCASE, lowercase, Title Case, and Sentence case.',
        qBn: 'কোন কোন কেস স্টাইল পাওয়া যায়?',
        aBn: 'UPPERCASE, lowercase, Title Case ও Sentence case সমর্থিত।'
      }
    ]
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
    origIdx: idx
  }))
    .sort((a, b) => {
      if (b.clicks !== a.clicks) return b.clicks - a.clicks;
      return a.origIdx - b.origIdx;
    })
    .slice(0, limit)
    .map(({ origIdx, ...rest }) => {
      void origIdx;
      return rest;
    });
}

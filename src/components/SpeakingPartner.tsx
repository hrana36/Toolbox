'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from '@/locales/i18n';

type ScenarioId = 'daily' | 'interview' | 'ielts' | 'office';
type IeltsPartId = 'part1' | 'part2' | 'part3';
type FeedbackMode = 'gentle' | 'coach';
type LevelId = 'beginner' | 'intermediate' | 'advanced';
type MicEngine = 'browser' | 'whisper';

type BandCriterion = { score: number; note: string };
type LineUpgrade = {
  original: string;
  status: 'needs_correction' | 'could_be_stronger' | 'working_well';
  criterion: 'FC' | 'LR' | 'GRA';
  improved: string;
  why: string;
};
type BandReport = {
  overallBand: number;
  criteria: {
    fluency: BandCriterion;
    lexical: BandCriterion;
    grammar: BandCriterion;
    pronunciation: BandCriterion;
  };
  strengths: string[];
  improvements: string[];
  lineUpgrades: LineUpgrade[];
  summaryBn: string;
};

const IELTS_CUE_CARDS: Array<{
  title: string;
  titleBn: string;
  bullets: string[];
}> = [
  {
    title: 'Describe a practical skill you have learned recently',
    titleBn: 'সম্প্রতি শেখা একটি বাস্তব দক্ষতা বর্ণনা করুন',
    bullets: [
      'What the skill is and when you learned it',
      'How you learned it (online, mentor, practice)',
      'What difficulties you faced at first',
      'And explain how this skill helps you now'
    ]
  },
  {
    title: 'Describe a place you visited that left a strong impression on you',
    titleBn: 'ভ্রমণ করা এমন একটি জায়গা বর্ণনা করুন যা আপনার মনে দাগ কেটেছে',
    bullets: [
      'Where the place is and when you went there',
      'Who you went with and what you saw',
      'What made the atmosphere memorable',
      'And explain why you would recommend it to others'
    ]
  },
  {
    title: 'Describe a piece of technology you find very useful in daily life',
    titleBn: 'দৈনন্দিন জীবনে খুবই দরকারি এমন একটি প্রযুক্তি বর্ণনা করুন',
    bullets: [
      'What the technology or app is',
      'How often you use it and what for',
      'How it saves you time or solves a problem',
      'And explain how your routine would change without it'
    ]
  },
  {
    title: 'Describe a person who inspired you to improve yourself',
    titleBn: 'এমন একজন মানুষের কথা বলুন যিনি আপনাকে অনুপ্রাণিত করেছেন',
    bullets: [
      'Who this person is and how you know them',
      'What qualities or achievements they have',
      'What specific advice or example they set',
      'And explain how they influenced your goals'
    ]
  }
];

const FILLER_REGEX = /\b(um+|uh+|er+|ah+|like|you know|actually|basically|literally|very very)\b/gi;

type TurnMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  betterWay?: string | null;
  tipBn?: string | null;
  encouragement?: string | null;
  translationBn?: string | null;
  translating?: boolean;
};

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

const SCENARIOS: Array<{
  id: ScenarioId;
  en: string;
  bn: string;
  starterEn: string;
  starterBn: string;
}> = [
  {
    id: 'daily',
    en: 'Daily Small Talk',
    bn: 'দৈনন্দিন কথোপকথন',
    starterEn: "Hi! Don't worry about grammar—just speak naturally like talking to a friend. What did you do today, or how is your day going?",
    starterBn: 'ভুল হওয়ার ভয় ছাড়াই বন্ধুর মতো ইংরেজিতে কথা বলুন।'
  },
  {
    id: 'interview',
    en: 'Job & IT Interview',
    bn: 'চাকরি ও আইটি ইন্টারভিউ',
    starterEn: "Welcome! Take a deep breath—this is a safe practice space. Could you briefly introduce yourself and tell me what kind of role you're aiming for?",
    starterBn: 'ইন্টারভিউয়ের ভয় কাটাতে নিজের পরিচয় দিয়ে শুরু করুন।'
  },
  {
    id: 'ielts',
    en: 'IELTS Speaking',
    bn: 'IELTS স্পিকিং',
    starterEn: "Hello! Let's practice Part 1 in a relaxed way. Where is your hometown, and what do you like most about living there?",
    starterBn: 'IELTS পার্ট ১–৩ প্রশ্নের সহজ প্র্যাকটিস করুন।'
  },
  {
    id: 'office',
    en: 'Office & Client Call',
    bn: 'অফিস ও ক্লায়েন্ট কল',
    starterEn: "Hi there! Imagine we're on a quick remote team call. What are you currently working on, and is anything blocking you?",
    starterBn: 'রিমোট অফিস বা ক্লায়েন্ট মিটিংয়ের ইংরেজি চর্চা করুন।'
  }
];

const CUE_CARDS: Array<{
  id: string;
  scenario: ScenarioId;
  labelEn: string;
  labelBn: string;
  prompt: string;
}> = [
  {
    id: 'ielts-skill',
    scenario: 'ielts',
    labelEn: 'IELTS Cue Card: A Skill to Learn',
    labelBn: 'IELTS: নতুন দক্ষতা শেখা',
    prompt: 'I want to practice an IELTS Cue Card: "Describe a practical skill you want to learn." Ask me to speak for a few sentences and give gentle feedback.'
  },
  {
    id: 'bd-it-intro',
    scenario: 'interview',
    labelEn: 'IT Job: Tell Me About Yourself',
    labelBn: 'আইটি ইন্টারভিউ: নিজের পরিচয়',
    prompt: 'Give me an L1 IT Support mock interview starter and ask me to introduce myself.'
  },
  {
    id: 'dns-triage',
    scenario: 'interview',
    labelEn: 'IT Scenario: Fix Slow Wi-Fi / DNS',
    labelBn: 'আইটি: Wi-Fi ও DNS সমস্যা',
    prompt: 'Pretend you are a user whose internet is slow. Ask me how I would troubleshoot DNS and Wi-Fi step by step.'
  },
  {
    id: 'client-delay',
    scenario: 'office',
    labelEn: 'Office Call: Explain a Delay Politely',
    labelBn: 'অফিস কল: বিনয়ের সাথে সময় নেওয়া',
    prompt: 'Roleplay a polite remote office call where I need to explain a 1-day task delay professionally.'
  }
];

type NeuralVoiceId =
  | 'en-US-AriaNeural'
  | 'en-US-GuyNeural'
  | 'en-GB-SoniaNeural'
  | 'en-US-AndrewMultilingualNeural';

const NEURAL_VOICES: Array<{ id: NeuralVoiceId; label: string }> = [
  { id: 'en-US-AriaNeural', label: 'Aria (Warm US Female)' },
  { id: 'en-US-GuyNeural', label: 'Guy (Friendly US Male)' },
  { id: 'en-GB-SoniaNeural', label: 'Sonia (Clear UK Female)' },
  { id: 'en-US-AndrewMultilingualNeural', label: 'Andrew (Smooth US Male)' }
];

export default function SpeakingPartner() {
  const { lang } = useTranslation();
  const [scenario, setScenario] = useState<ScenarioId>('daily');
  const [ieltsPart, setIeltsPart] = useState<IeltsPartId>('part1');
  const [cueCardIdx, setCueCardIdx] = useState(0);
  const [prepNotes, setPrepNotes] = useState('');
  const [timerMode, setTimerMode] = useState<'idle' | 'prep' | 'speak'>('idle');
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [feedbackMode, setFeedbackMode] = useState<FeedbackMode>('gentle');
  const [level, setLevel] = useState<LevelId>('beginner');
  const [micEngine, setMicEngine] = useState<MicEngine>('browser');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speechRate, setSpeechRate] = useState<0.85 | 1>(1);
  const [neuralVoice, setNeuralVoice] = useState<NeuralVoiceId>('en-US-AriaNeural');
  const [previewingVoice, setPreviewingVoice] = useState(false);
  const [inCall, setInCall] = useState(false);
  const [callMuted, setCallMuted] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);

  const [messages, setMessages] = useState<TurnMessage[]>([
    {
      id: 'init-0',
      role: 'assistant',
      text: SCENARIOS[0].starterEn,
      encouragement: 'Safe Space · Zero Judgment'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [sessionSummary, setSessionSummary] = useState<string | null>(null);
  const [bandReport, setBandReport] = useState<BandReport | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [browserSpeechSupported, setBrowserSpeechSupported] = useState(false);
  const [micPermission, setMicPermission] = useState<'unknown' | 'prompt' | 'granted' | 'denied' | 'unsupported'>('unknown');

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaChunksRef = useRef<Blob[]>([]);
  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlCacheRef = useRef<Map<string, string>>(new Map());
  const callActiveRef = useRef(false);
  const callMutedRef = useRef(false);
  const messagesRef = useRef<TurnMessage[]>(messages);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const supported = Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
    setBrowserSpeechSupported(supported);
    if (!supported) {
      setMicEngine('whisper');
    }

    if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'microphone' as PermissionName })
        .then((status) => {
          setMicPermission(status.state);
          status.onchange = () => setMicPermission(status.state);
        })
        .catch(() => {
          if (!navigator.mediaDevices?.getUserMedia) setMicPermission('unsupported');
        });
    } else if (typeof navigator !== 'undefined' && !navigator.mediaDevices?.getUserMedia) {
      setMicPermission('unsupported');
    }
  }, []);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sessionSummary, bandReport]);

  useEffect(() => {
    const id = setInterval(() => {
      setSessionSeconds((s) => s + 1);
      if (callActiveRef.current) {
        setCallSeconds((c) => c + 1);
      }
      if (timerMode !== 'idle') {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            setTimerMode('idle');
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => clearInterval(id);
  }, [timerMode]);

  useEffect(() => {
    const cacheMap = audioUrlCacheRef.current;
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      for (const objUrl of Array.from(cacheMap.values())) {
        URL.revokeObjectURL(objUrl);
      }
      cacheMap.clear();
    };
  }, []);

  const speakWithBrowserFallback = (text: string, onDone?: () => void) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
      onDone?.();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = speechRate;
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.startsWith('en') && /natural|google|aria|jenny|zira/i.test(v.name)) ||
      voices.find((v) => v.lang.startsWith('en'));
    if (preferredVoice) utterance.voice = preferredVoice;
    setIsAiSpeaking(true);
    utterance.onend = () => {
      setIsAiSpeaking(false);
      onDone?.();
    };
    utterance.onerror = () => {
      setIsAiSpeaking(false);
      onDone?.();
    };
    window.speechSynthesis.speak(utterance);
  };

  const speakText = async (text: string, onDone?: () => void) => {
    const clean = text.trim();
    if (typeof window === 'undefined' || !clean) {
      onDone?.();
      return;
    }

    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    const cacheKey = `${neuralVoice}|${speechRate}|${clean}`;
    try {
      let audioUrl = audioUrlCacheRef.current.get(cacheKey);
      if (!audioUrl) {
        const res = await fetch('/api/speaking-tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: clean, voice: neuralVoice, rate: speechRate })
        });
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('audio')) {
          speakWithBrowserFallback(clean, onDone);
          return;
        }
        const blob = await res.blob();
        audioUrl = URL.createObjectURL(blob);
        audioUrlCacheRef.current.set(cacheKey, audioUrl);
      }

      const audio = new Audio(audioUrl);
      activeAudioRef.current = audio;
      setIsAiSpeaking(true);
      audio.onended = () => {
        setIsAiSpeaking(false);
        onDone?.();
      };
      audio.onerror = () => {
        setIsAiSpeaking(false);
        onDone?.();
      };
      await audio.play();
    } catch {
      speakWithBrowserFallback(clean, onDone);
    }
  };

  const resetSession = (nextScenario: ScenarioId) => {
    setScenario(nextScenario);
    setSessionSummary(null);
    setBandReport(null);
    setTimerMode('idle');
    setTimerSeconds(0);
    setSessionSeconds(0);
    setStatusNote('');
    const meta = SCENARIOS.find((s) => s.id === nextScenario) || SCENARIOS[0];
    setMessages([
      {
        id: `init-${Date.now()}`,
        role: 'assistant',
        text: meta.starterEn,
        encouragement: 'Safe Space · Zero Judgment'
      }
    ]);
    if (autoSpeak) void speakText(meta.starterEn);
  };

  const switchIeltsPart = (part: IeltsPartId) => {
    setIeltsPart(part);
    setTimerMode('idle');
    setTimerSeconds(0);
    const card = IELTS_CUE_CARDS[cueCardIdx];
    const starter =
      part === 'part1'
        ? "Let's begin IELTS Part 1. Tell me about your hometown—what do you enjoy most about living there?"
        : part === 'part2'
          ? `This is IELTS Part 2 (Cue Card). Take 1 minute to prepare notes on: "${card.title}". When ready, tap Speak and talk for 1–2 minutes.`
          : "Now let's move to IELTS Part 3 (Discussion). Why do you think some people find it harder to learn new practical skills as they get older?";
    setMessages((prev) => [
      ...prev,
      {
        id: `part-${Date.now()}`,
        role: 'assistant',
        text: starter,
        encouragement: `IELTS ${part.toUpperCase()}`
      }
    ]);
    if (autoSpeak) void speakText(starter);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const previewSelectedVoice = async () => {
    if (previewingVoice) return;
    setPreviewingVoice(true);
    await speakText("Hi there! I'm your AI speaking partner. Let's practice together with zero pressure.");
    setPreviewingVoice(false);
  };

  const sendTurn = async (textOverride?: string) => {
    const content = (textOverride ?? inputText).trim();
    if (!content || isSending) return;

    const userMsg: TurnMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: content
    };
    const nextHistory = [...messagesRef.current, userMsg];
    setMessages(nextHistory);
    if (!textOverride) setInputText('');
    setIsSending(true);
    setStatusNote('');

    try {
      const res = await fetch('/api/speaking-partner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reply',
          scenario,
          ieltsPart: scenario === 'ielts' ? ieltsPart : undefined,
          feedbackMode,
          level,
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text }))
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusNote(data?.error || 'Could not reach AI partner right now.');
        return;
      }

      const aiMsg: TurnMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply || "That's a great thought! Could you tell me more?",
        betterWay: data.betterWay || null,
        tipBn: data.tipBn || null,
        encouragement: data.encouragement || null
      };
      setMessages((prev) => [...prev, aiMsg]);
      if (autoSpeak || callActiveRef.current) {
        void speakText(aiMsg.text, () => {
          if (callActiveRef.current && !callMutedRef.current) {
            if (micEngine === 'browser' && browserSpeechSupported) {
              void startBrowserMic();
            } else {
              void startWhisperMic();
            }
          }
        });
      }
    } catch {
      setStatusNote(
        lang === 'en'
          ? 'Network hiccup — please try sending again.'
          : 'নেটওয়ার্ক সমস্যা হয়েছে — অনুগ্রহ করে আবার চেষ্টা করুন।'
      );
    } finally {
      setIsSending(false);
    }
  };

  const translateMessageToBn = async (msgId: string, text: string) => {
    setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, translating: true } : m)));
    try {
      const res = await fetch('/api/speaking-partner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'translate', textToTranslate: text })
      });
      const data = await res.json();
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId ? { ...m, translating: false, translationBn: data?.translationBn || '' } : m
        )
      );
    } catch {
      setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, translating: false } : m)));
    }
  };

  const generateSessionSummary = async () => {
    if (summaryLoading) return;
    setSummaryLoading(true);
    try {
      const res = await fetch('/api/speaking-partner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'summary',
          scenario,
          level,
          messages: messages.map((m) => ({ role: m.role, text: m.text }))
        })
      });
      const data = await res.json();
      setBandReport(data?.bandReport || null);
      setSessionSummary(data?.summary || 'Great practice session!');
    } catch {
      setStatusNote('Could not generate session summary right now.');
    } finally {
      setSummaryLoading(false);
    }
  };

  const requestMicPermission = async (): Promise<boolean> => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicPermission('unsupported');
      setStatusNote(
        lang === 'en'
          ? 'Microphone API is unavailable on this browser/HTTP context. Ensure HTTPS and type your reply below.'
          : 'এই ব্রাউজারে মাইক্রোফোন সাপোর্ট নেই। নিচে টাইপ করেও কথা বলতে পারবেন।'
      );
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      setMicPermission('granted');
      setStatusNote('');
      return true;
    } catch (err: unknown) {
      const errName = err instanceof Error ? err.name : '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError' || errName === 'SecurityError') {
        setMicPermission('denied');
        setStatusNote(
          lang === 'en'
            ? 'Microphone blocked by browser/site settings. Tap the 🔒 icon in your browser address bar → Permissions → Microphone → Allow, then reload.'
            : 'ব্রাউজার থেকে মাইক্রোফোন ব্লক করা আছে। অ্যাড্রেস বারের 🔒 আইকনে ট্যাপ করে Microphone → Allow দিয়ে পেজ রিলোড করুন।'
        );
      } else {
        setStatusNote(
          lang === 'en'
            ? `Could not access microphone (${errName || 'device unavailable'}). Check if another app is using your mic.`
            : 'মাইক্রোফোন চালু করা যায়নি। অন্য কোনো অ্যাপ মাইক্রোফোন ব্যবহার করছে কিনা দেখুন।'
        );
      }
      return false;
    }
  };

  const startBrowserMic = async () => {
    if (micPermission !== 'granted') {
      const allowed = await requestMicPermission();
      if (!allowed) return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      setStatusNote('Browser speech recognition is unavailable here—switch to Whisper AI Mic or type below.');
      return;
    }

    const recognition = new Rec();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;

    let latestTranscript = '';
    recognition.onresult = (event) => {
      let combined = '';
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0].transcript + ' ';
      }
      latestTranscript = combined.trim();
      setInputText(latestTranscript);
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error === 'not-allowed') {
        setStatusNote(
          lang === 'en'
            ? 'Microphone permission denied. Allow mic access or type your reply below.'
            : 'মাইক্রোফোন অনুমতি দেওয়া হয়নি। নিচে টাইপ করেও কথা বলতে পারবেন।'
        );
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      if (latestTranscript.trim()) {
        if (callActiveRef.current) {
          setInputText('');
          void sendTurn(latestTranscript.trim());
        } else {
          setInputText(latestTranscript.trim());
        }
      }
    };

    recognitionRef.current = recognition;
    setStatusNote('');
    setIsListening(true);
    recognition.start();
  };

  const startWhisperMic = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatusNote('Microphone recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicPermission('granted');
      const recorder = new MediaRecorder(stream);
      mediaChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) mediaChunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(mediaChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 500) return;
        setIsTranscribing(true);
        setStatusNote(lang === 'en' ? 'Transcribing your voice...' : 'আপনার কথা টেক্সটে রূপান্তর হচ্ছে...');
        try {
          const form = new FormData();
          form.append('audio', blob, 'speech.webm');
          const res = await fetch('/api/speaking-transcribe', { method: 'POST', body: form });
          const data = await res.json();
          if (data?.text) {
            if (callActiveRef.current) {
              setStatusNote('');
              void sendTurn(data.text);
            } else {
              setInputText((prev) => (prev ? `${prev} ${data.text}` : data.text));
              setStatusNote('');
            }
          } else {
            setStatusNote(
              lang === 'en'
                ? 'Could not hear clearly—try Browser Mic or type your reply.'
                : 'স্পষ্ট শোনা যায়নি—আবার বলুন বা নিচে টাইপ করুন।'
            );
          }
        } catch {
          setStatusNote('Voice transcription failed—please try Browser Mic or typing.');
        } finally {
          setIsTranscribing(false);
        }
      };
      mediaRecorderRef.current = recorder;
      setStatusNote('');
      setIsListening(true);
      recorder.start();
    } catch {
      setStatusNote('Microphone permission denied. You can still type your answers anytime.');
    }
  };

  const toggleMic = () => {
    if (isListening) {
      if (micEngine === 'browser') {
        recognitionRef.current?.stop();
      } else {
        mediaRecorderRef.current?.stop();
      }
      setIsListening(false);
      return;
    }
    if (micEngine === 'browser') {
      void startBrowserMic();
    } else {
      void startWhisperMic();
    }
  };

  const userMessages = messages.filter((m) => m.role === 'user');
  const userTurns = userMessages.length;
  const totalUserWords = userMessages.reduce(
    (sum, m) => sum + m.text.trim().split(/\s+/).filter(Boolean).length,
    0
  );
  const fillerCount = userMessages.reduce(
    (sum, m) => sum + (m.text.match(FILLER_REGEX)?.length ?? 0),
    0
  );
  const avgWordsPerTurn = userTurns > 0 ? Math.round(totalUserWords / userTurns) : 0;

  const handleShareProgress = async () => {
    const shareText = `Just practiced ${userTurns} turn${userTurns === 1 ? '' : 's'} of spoken English (${scenario}) on RanaToolbox AI Speaking Partner — zero judgment, built for learners! Try free: https://ranatoolbox.com/tools/speaking-partner`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'AI English Speaking Partner | RanaToolbox',
          text: shareText,
          url: 'https://ranatoolbox.com/tools/speaking-partner'
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(shareText);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2200);
    }
  };

  const handleCueCard = (card: (typeof CUE_CARDS)[number]) => {
    setScenario(card.scenario);
    void sendTurn(card.prompt);
  };

  const startAiCall = async () => {
    const allowed = micPermission === 'granted' ? true : await requestMicPermission();
    if (!allowed) return;
    callActiveRef.current = true;
    callMutedRef.current = false;
    setInCall(true);
    setCallMuted(false);
    setCallSeconds(0);
    setAutoSpeak(true);
    const lastAssistant = [...messagesRef.current].reverse().find((m) => m.role === 'assistant');
    const opener = lastAssistant?.text || SCENARIOS[0].starterEn;
    void speakText(opener, () => {
      if (callActiveRef.current && !callMutedRef.current) {
        if (micEngine === 'browser' && browserSpeechSupported) {
          void startBrowserMic();
        } else {
          void startWhisperMic();
        }
      }
    });
  };

  const endAiCall = () => {
    callActiveRef.current = false;
    setInCall(false);
    setIsAiSpeaking(false);
    if (isListening) {
      if (micEngine === 'browser') recognitionRef.current?.stop();
      else mediaRecorderRef.current?.stop();
      setIsListening(false);
    }
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const toggleCallMute = () => {
    const next = !callMuted;
    callMutedRef.current = next;
    setCallMuted(next);
    if (next && isListening) {
      if (micEngine === 'browser') recognitionRef.current?.stop();
      else mediaRecorderRef.current?.stop();
      setIsListening(false);
    } else if (!next && callActiveRef.current && !isAiSpeaking && !isSending) {
      if (micEngine === 'browser' && browserSpeechSupported) void startBrowserMic();
      else void startWhisperMic();
    }
  };

  const activeVoiceLabel =
    NEURAL_VOICES.find((v) => v.id === neuralVoice)?.label.split(' (')[0] || 'Aria';

  return (
    <div className="space-y-5 animate-[fadeIn_0.3s_ease-out]">
      {/* IELTSly-Style AI Calling Card (Hands-Free Live Voice Partner) */}
      <div
        className={`rounded-xl border p-4 transition-all ${
          inCall
            ? 'bg-gradient-to-br from-emerald-950/40 via-slate-900/95 to-cyan-950/30 border-emerald-400/60 shadow-[0_0_28px_rgba(16,185,129,0.18)]'
            : 'bg-slate-900/60 border-slate-800'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`relative w-12 h-12 rounded-full flex items-center justify-center font-mono font-bold text-lg border ${
                isAiSpeaking
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 ring-4 ring-cyan-400/20 animate-pulse'
                  : inCall
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-slate-950 border-slate-700 text-cyan-300'
              }`}
            >
              {activeVoiceLabel[0]}
              {inCall && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-slate-950" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">
                  {activeVoiceLabel} AI · {lang === 'en' ? 'Speaking Partner' : 'স্পিকিং পার্টনার'}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${
                    inCall
                      ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                      : 'bg-slate-950 border-slate-700 text-slate-400'
                  }`}
                >
                  {inCall
                    ? isAiSpeaking
                      ? '🔊 AI Speaking...'
                      : isSending
                        ? '⏳ Thinking...'
                        : callMuted
                          ? '🔇 Muted'
                          : isListening
                            ? '🎙 Listening...'
                            : `📞 Live · ${formatTimer(callSeconds)}`
                    : lang === 'en'
                      ? 'Hands-Free AI Call'
                      : 'হ্যান্ডস-ফ্রি এআই কল'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {inCall
                  ? lang === 'en'
                    ? 'Just talk naturally—AI replies aloud and automatically listens for your next turn.'
                    : 'স্বাভাবিকভাবে কথা বলুন—এআই উত্তর দিয়ে আবার নিজে থেকেই আপনার কথা শুনবে।'
                  : lang === 'en'
                    ? 'Talk like a real phone call—no clicking Send every turn. Zero judgment, 100% private.'
                    : 'ফোন কলের মতো কথা বলুন—প্রতিবার সেন্ড চাপতে হবে না। সম্পূর্ণ নিরাপদ ও ফ্রি।'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!inCall ? (
              <button
                type="button"
                onClick={() => void startAiCall()}
                className="px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.35)] transition flex items-center gap-2"
              >
                <span>📞</span>
                <span>{lang === 'en' ? 'Start AI Call' : 'এআই কল শুরু করুন'}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={toggleCallMute}
                  className={`px-3 py-2 rounded-lg font-mono text-xs font-bold border transition ${
                    callMuted
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-cyan-400/50'
                  }`}
                >
                  {callMuted ? '🔇 Unmute' : '🎙 Mute'}
                </button>
                {isListening && micEngine === 'whisper' && (
                  <button
                    type="button"
                    onClick={() => {
                      mediaRecorderRef.current?.stop();
                      setIsListening(false);
                    }}
                    className="px-3 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono text-xs font-bold transition"
                  >
                    ⏭ Send Turn
                  </button>
                )}
                <button
                  type="button"
                  onClick={endAiCall}
                  className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold uppercase tracking-wider transition"
                >
                  📵 {lang === 'en' ? 'End Call' : 'কল শেষ'}
                </button>
              </>
            )}
          </div>
        </div>

        {inCall && (
          <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-4">
            <span className="text-[11px] font-mono text-slate-400">
              {lang === 'en' ? 'Call Timer:' : 'কল সময়:'}{' '}
              <strong className="text-emerald-300">{formatTimer(callSeconds)}</strong>
            </span>
            <div className="flex items-center gap-1 h-6" aria-hidden="true">
              {[35, 75, 50, 95, 65, 100, 45, 85, 60, 90, 40, 70, 55, 80].map((h, idx) => (
                <span
                  key={idx}
                  className={`w-1 rounded-full transition-all ${
                    isAiSpeaking
                      ? 'bg-cyan-400 animate-pulse'
                      : isListening && !callMuted
                        ? 'bg-emerald-400 animate-pulse'
                        : 'bg-slate-700'
                  }`}
                  style={{
                    height: isAiSpeaking || (isListening && !callMuted) ? `${h}%` : '22%',
                    animationDelay: `${idx * 65}ms`
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Safe Space Banner */}
      <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {lang === 'en'
              ? 'AI ENGLISH SPEAKING PARTNER · ZERO JUDGMENT ZONE'
              : 'এআই ইংরেজি স্পিকিং পার্টনার · জড়তাহীন নিরাপদ পরিবেশ'}
          </div>
          <p className="text-xs text-slate-300 mt-1">
            {lang === 'en'
              ? 'Practice spoken English privately without fear of mistakes or human criticism. Speak via mic or type—get gentle, real-time replies & Bangla hints.'
              : 'মানুষের সমালোচনা বা ভুল হওয়ার ভয় ছাড়াই একা ইংরেজিতে কথা বলার প্র্যাকটিস করুন। মাইক্রোফোনে বলুন অথবা টাইপ করুন—সাথে থাকছে সহজ বাংলা সাহায্য।'}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] font-mono text-cyan-300">
            {lang === 'en' ? `Turns: ${userTurns}` : `কথা বলেছেন: ${userTurns} বার`}
          </span>
          {userTurns >= 2 && (
            <button
              type="button"
              onClick={generateSessionSummary}
              disabled={summaryLoading}
              className="px-3 py-1.5 rounded bg-cyan-500/15 border border-cyan-400/50 text-cyan-300 hover:bg-cyan-500/25 text-xs font-mono transition"
            >
              {summaryLoading
                ? '...'
                : lang === 'en'
                  ? 'Finish & Get Band Score'
                  : 'ব্যান্ড স্কোর ও ফিডব্যাক'}
            </button>
          )}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-900/40 border border-slate-800/80 rounded-lg p-3">
        {/* Scenario Picker */}
        <div>
          <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1.5">
            {lang === 'en' ? 'Practice Scenario' : 'প্র্যাকটিস বিষয়'}
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => resetSession(s.id)}
                className={`px-2 py-1.5 rounded text-[11px] font-mono text-left border transition ${
                  scenario === s.id
                    ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {lang === 'en' ? s.en : s.bn}
              </button>
            ))}
          </div>
        </div>

        {/* Level & Coaching Mode */}
        <div className="space-y-2">
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">
              {lang === 'en' ? 'English Level' : 'আপনার লেভেল'}
            </label>
            <div className="flex gap-1.5">
              {(['beginner', 'intermediate', 'advanced'] as LevelId[]).map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setLevel(lv)}
                  className={`flex-1 py-1 rounded text-[11px] font-mono capitalize border transition ${
                    level === lv
                      ? 'bg-emerald-500/15 border-emerald-400 text-emerald-300'
                      : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {lv}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">
              {lang === 'en' ? 'Correction Style' : 'সংশোধনের ধরন'}
            </label>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setFeedbackMode('gentle')}
                className={`flex-1 py-1 rounded text-[11px] font-mono border transition ${
                  feedbackMode === 'gentle'
                    ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400'
                }`}
              >
                {lang === 'en' ? 'Gentle (Confidence)' : 'সহজ (আত্মবিশ্বাস)'}
              </button>
              <button
                type="button"
                onClick={() => setFeedbackMode('coach')}
                className={`flex-1 py-1 rounded text-[11px] font-mono border transition ${
                  feedbackMode === 'coach'
                    ? 'bg-amber-500/15 border-amber-400 text-amber-300'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400'
                }`}
              >
                {lang === 'en' ? 'Detailed Coach' : 'বিস্তারিত কোচ'}
              </button>
            </div>
          </div>
        </div>

        {/* Voice Engine & Playback */}
        <div className="space-y-2">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="block text-[10px] font-mono text-slate-400 uppercase">
                {lang === 'en' ? 'Mic Recognition' : 'ভয়েস ইনপুট'}
              </label>
              {micPermission === 'granted' ? (
                <span className="text-[10px] font-mono text-emerald-400">✓ Mic Ready</span>
              ) : (
                <button
                  type="button"
                  onClick={() => void requestMicPermission()}
                  className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/50 text-amber-300 hover:bg-amber-500/25 transition"
                >
                  {micPermission === 'denied'
                    ? (lang === 'en' ? '⚠ Mic Blocked (Retry)' : '⚠ ব্লক করা (চেষ্টা করুন)')
                    : (lang === 'en' ? '🔓 Allow Mic' : '🔓 মাইক অনুমতি দিন')}
                </button>
              )}
            </div>
            <div className="flex gap-1.5">
              {browserSpeechSupported && (
                <button
                  type="button"
                  onClick={() => setMicEngine('browser')}
                  className={`flex-1 py-1 rounded text-[11px] font-mono border transition ${
                    micEngine === 'browser'
                      ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300'
                      : 'bg-slate-950/70 border-slate-800 text-slate-400'
                  }`}
                >
                  Live Browser Mic
                </button>
              )}
              <button
                type="button"
                onClick={() => setMicEngine('whisper')}
                className={`flex-1 py-1 rounded text-[11px] font-mono border transition ${
                  micEngine === 'whisper'
                    ? 'bg-emerald-500/15 border-emerald-400 text-emerald-300'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400'
                }`}
              >
                Whisper AI (BD Accent)
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setAutoSpeak((v) => !v)}
              className={`px-2.5 py-1 rounded text-[11px] font-mono border transition ${
                autoSpeak
                  ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300'
                  : 'bg-slate-950/70 border-slate-800 text-slate-400'
              }`}
            >
              {autoSpeak ? '🔊 Auto-Speak ON' : '🔇 Auto-Speak OFF'}
            </button>
            <button
              type="button"
              onClick={() => setSpeechRate((r) => (r === 1 ? 0.85 : 1))}
              className="px-2.5 py-1 rounded text-[11px] font-mono bg-slate-950/70 border border-slate-800 text-slate-300 hover:border-cyan-400/50 transition"
            >
              {speechRate === 0.85 ? '🐢 0.85× Slow' : '⚡ 1.0× Normal'}
            </button>
          </div>
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">
              {lang === 'en' ? 'Human Neural Voice' : 'ন্যাচারাল ভয়েস'}
            </label>
            <div className="flex gap-1.5">
              <select
                value={neuralVoice}
                onChange={(e) => setNeuralVoice(e.target.value as NeuralVoiceId)}
                className="flex-1 min-w-0 bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-[11px] font-mono text-cyan-300 focus:outline-none focus:border-cyan-400/50"
              >
                {NEURAL_VOICES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => void previewSelectedVoice()}
                disabled={previewingVoice}
                title="Hear voice preview"
                className="px-2 py-1 rounded bg-slate-950 border border-slate-800 hover:border-cyan-400/50 text-[11px] font-mono text-cyan-300 shrink-0 transition"
              >
                {previewingVoice ? '...' : '🔊'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* IELTS Exam Room (Parts 1 · 2 · 3 + Cue Card Prep/Speak Timers) */}
      {scenario === 'ielts' && (
        <div className="bg-slate-900/50 border border-cyan-500/30 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'part1', label: '1 · Interview' },
                  { id: 'part2', label: '2 · Cue Card (1m + 2m)' },
                  { id: 'part3', label: '3 · Discussion' }
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => switchIeltsPart(p.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-mono border transition ${
                    ieltsPart === p.id
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-emerald-300">
              ⏱ {formatTimer(sessionSeconds)}
            </span>
          </div>

          {ieltsPart === 'part2' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300">
                    IELTS Part 2 · Cue Card
                  </span>
                  <button
                    type="button"
                    onClick={() => setCueCardIdx((i) => (i + 1) % IELTS_CUE_CARDS.length)}
                    className="text-[10px] font-mono text-cyan-300 hover:underline"
                  >
                    ↻ Next Cue Card
                  </button>
                </div>
                <p className="text-sm font-bold text-white">
                  {IELTS_CUE_CARDS[cueCardIdx].title}
                </p>
                {lang === 'bn' && (
                  <p className="text-xs text-emerald-300">{IELTS_CUE_CARDS[cueCardIdx].titleBn}</p>
                )}
                <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                  {IELTS_CUE_CARDS[cueCardIdx].bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTimerMode('prep');
                      setTimerSeconds(60);
                    }}
                    className={`px-2.5 py-1 rounded text-[11px] font-mono border transition ${
                      timerMode === 'prep'
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400/50'
                    }`}
                  >
                    {timerMode === 'prep' ? `📝 Prep ${formatTimer(timerSeconds)}` : '📝 1-Min Prep'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerMode('speak');
                      setTimerSeconds(120);
                      if (!isListening) toggleMic();
                    }}
                    className={`px-2.5 py-1 rounded text-[11px] font-mono border transition ${
                      timerMode === 'speak'
                        ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-400/50'
                    }`}
                  >
                    {timerMode === 'speak' ? `🎙 Speak ${formatTimer(timerSeconds)}` : '🎙 2-Min Speak'}
                  </button>
                  {timerMode !== 'idle' && (
                    <button
                      type="button"
                      onClick={() => {
                        setTimerMode('idle');
                        setTimerSeconds(0);
                      }}
                      className="text-[11px] font-mono text-slate-400 hover:text-white"
                    >
                      Stop Timer
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-col">
                <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                  {lang === 'en' ? 'Cue Card Scratchpad (Jot down bullet points)' : 'নোটস (বলবার আগে মূল পয়েন্ট লিখুন)'}
                </label>
                <textarea
                  value={prepNotes}
                  onChange={(e) => setPrepNotes(e.target.value)}
                  rows={6}
                  placeholder="• Who / When / Where&#10;• 2–3 strong adjectives&#10;• Reason & personal reflection..."
                  className="flex-1 w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-400/50 resize-none"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* IELTS Cue Cards & BD IT Interview Starter Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
          {lang === 'en' ? 'Quick Starters:' : 'দ্রুত শুরু করুন:'}
        </span>
        {CUE_CARDS.map((card) => (
          <button
            key={card.id}
            type="button"
            disabled={isSending}
            onClick={() => handleCueCard(card)}
            className="px-2.5 py-1 rounded-full bg-slate-900/90 hover:bg-cyan-500/15 border border-slate-700 hover:border-cyan-400/60 text-[11px] font-mono text-cyan-300 transition-colors"
          >
            ⚡ {lang === 'en' ? card.labelEn : card.labelBn}
          </button>
        ))}
      </div>

      {/* Conversation Feed */}
      <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 h-[340px] overflow-y-auto space-y-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-cyan-950/60 border border-cyan-500/40 text-cyan-50'
                  : 'bg-slate-900/90 border border-slate-800 text-slate-100'
              }`}
            >
              {m.encouragement && m.role === 'assistant' && (
                <div className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider mb-1">
                  ✓ {m.encouragement}
                </div>
              )}
              <p>{m.text}</p>

              {/* Gentle Coach Suggestion */}
              {(m.betterWay || m.tipBn) && (
                <div className="mt-2.5 pt-2 border-t border-slate-800/80 text-xs space-y-1">
                  {m.betterWay && (
                    <div className="text-amber-300">
                      <span className="font-mono text-[10px] uppercase text-amber-400 mr-1.5">
                        Better way:
                      </span>
                      &ldquo;{m.betterWay}&rdquo;
                    </div>
                  )}
                  {m.tipBn && <div className="text-slate-400 text-[11px]">💡 {m.tipBn}</div>}
                </div>
              )}

              {/* Bangla Rescue Translation */}
              {m.translationBn && (
                <div className="mt-2 pt-2 border-t border-slate-800 text-xs text-emerald-300">
                  🇧🇩 {m.translationBn}
                </div>
              )}
            </div>

            {m.role === 'assistant' && (
              <div className="flex items-center gap-2 mt-1.5">
                <button
                  type="button"
                  onClick={() => speakText(m.text)}
                  className="text-[11px] font-mono text-slate-400 hover:text-cyan-300 transition"
                >
                  🔊 {lang === 'en' ? 'Listen' : 'শুনুন'}
                </button>
                <span className="text-slate-700">·</span>
                <button
                  type="button"
                  onClick={() => translateMessageToBn(m.id, m.text)}
                  disabled={m.translating}
                  className="text-[11px] font-mono text-slate-400 hover:text-emerald-300 transition"
                >
                  {m.translating ? '...' : 'বাংলায় অর্থ দেখুন'}
                </button>
              </div>
            )}
          </div>
        ))}

        {isSending && (
          <div className="text-xs font-mono text-cyan-400 animate-pulse">
            Tomla Speaking Partner is thinking...
          </div>
        )}

        {(bandReport || sessionSummary) && (
          <div className="bg-slate-900/90 border border-emerald-500/40 rounded-xl p-4 text-xs text-slate-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                {bandReport && (
                  <div className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/60 text-center">
                    <div className="text-[10px] font-mono uppercase text-emerald-300">Est. Band</div>
                    <div className="text-xl font-extrabold text-white">{bandReport.overallBand.toFixed(1)}</div>
                  </div>
                )}
                <div>
                  <div className="font-mono font-bold text-emerald-400 uppercase">
                    📊 {lang === 'en' ? 'IELTSly-Style Band Scorecard & Feedback' : 'ব্যান্ড স্কোর ও বিস্তারিত মূল্যায়ন'}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-1 text-[11px] font-mono text-slate-400">
                    <span>Words: <strong className="text-cyan-300">{totalUserWords}</strong></span>
                    <span>· Avg/Turn: <strong className="text-cyan-300">{avgWordsPerTurn}w</strong></span>
                    <span>· Fillers: <strong className={fillerCount > 3 ? 'text-amber-300' : 'text-emerald-300'}>{fillerCount}</strong></span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleShareProgress}
                className="px-2.5 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/50 text-emerald-300 font-mono text-[11px] transition-colors"
              >
                {copiedShare
                  ? (lang === 'en' ? '✓ Copied Share Link!' : '✓ লিংক কপি হয়েছে!')
                  : (lang === 'en' ? '📤 Share Practice' : '📤 শেয়ার করুন')}
              </button>
            </div>

            {bandReport ? (
              <div className="space-y-4">
                {/* 4 Cambridge Criteria */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(
                    [
                      { key: 'fluency', label: 'Fluency & Coherence (FC)' },
                      { key: 'lexical', label: 'Lexical Resource (LR)' },
                      { key: 'grammar', label: 'Grammar Range & Accuracy (GRA)' },
                      { key: 'pronunciation', label: 'Pronunciation & Clarity (PRON)' }
                    ] as const
                  ).map(({ key, label }) => {
                    const item = bandReport.criteria[key];
                    const pct = Math.min(100, Math.max(10, Math.round((item.score / 9) * 100)));
                    return (
                      <div key={key} className="bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-slate-300">{label}</span>
                          <span className="text-cyan-300 font-bold">{item.score.toFixed(1)}</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400" style={{ width: `${pct}%` }} />
                        </div>
                        <p className="text-[11px] text-slate-400">{item.note}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Line-by-Line Upgrades */}
                {Array.isArray(bandReport.lineUpgrades) && bandReport.lineUpgrades.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-mono uppercase text-cyan-300">
                      ✨ Line-by-Line Band 8 Upgrade Suggestions
                    </div>
                    {bandReport.lineUpgrades.map((u, idx) => {
                      const badgeClass =
                        u.status === 'needs_correction'
                          ? 'bg-rose-500/15 border-rose-400/50 text-rose-300'
                          : u.status === 'could_be_stronger'
                            ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                            : 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300';
                      const statusLabel =
                        u.status === 'needs_correction'
                          ? 'Needs correction'
                          : u.status === 'could_be_stronger'
                            ? 'Could be stronger'
                            : 'Working well';
                      return (
                        <div key={idx} className="bg-slate-950/90 border border-slate-800 rounded-lg p-3 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${badgeClass}`}>
                              {statusLabel}
                            </span>
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300">
                              {u.criterion}
                            </span>
                          </div>
                          <div className="text-slate-400">
                            <span className="font-mono text-[10px] uppercase mr-1.5">You said:</span>
                            &ldquo;{u.original}&rdquo;
                          </div>
                          <div className="text-emerald-300">
                            <span className="font-mono text-[10px] uppercase mr-1.5">Band 8 Upgrade:</span>
                            &ldquo;{u.improved}&rdquo;
                          </div>
                          <div className="text-[11px] text-slate-400">💡 {u.why}</div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Strengths & Next Fixes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="bg-emerald-950/25 border border-emerald-500/30 rounded-lg p-2.5">
                    <div className="text-[10px] font-mono uppercase text-emerald-300 mb-1">✓ Strengths</div>
                    <ul className="list-disc list-inside text-[11px] text-slate-300 space-y-0.5">
                      {bandReport.strengths?.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-amber-950/20 border border-amber-500/30 rounded-lg p-2.5">
                    <div className="text-[10px] font-mono uppercase text-amber-300 mb-1">🎯 Next Focus</div>
                    <ul className="list-disc list-inside text-[11px] text-slate-300 space-y-0.5">
                      {bandReport.improvements?.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {bandReport.summaryBn && (
                  <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 text-emerald-300 text-xs">
                    🇧🇩 {bandReport.summaryBn}
                  </div>
                )}
              </div>
            ) : (
              <div className="whitespace-pre-line">{sessionSummary}</div>
            )}
          </div>
        )}
        <div ref={feedEndRef} />
      </div>

      {/* Status Notice */}
      {statusNote && (
        <div className="text-xs font-mono text-amber-300 bg-amber-950/30 border border-amber-500/30 rounded px-3 py-2">
          {statusNote}
        </div>
      )}

      {/* Live Audio Waveform Strip */}
      {isListening && (
        <div className="flex items-center justify-between gap-3 bg-rose-950/25 border border-rose-500/40 rounded-lg px-3.5 py-2">
          <div className="flex items-center gap-2 text-xs font-mono text-rose-300">
            <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
            <span>{lang === 'en' ? 'Listening live...' : 'শোনা হচ্ছে...'}</span>
          </div>
          <div className="flex items-center gap-1 h-5" aria-hidden="true">
            {[40, 85, 55, 100, 65, 90, 45, 80, 60, 95, 50, 75].map((h, idx) => (
              <span
                key={idx}
                className="w-1 rounded-full bg-gradient-to-t from-rose-400 to-cyan-300 animate-pulse"
                style={{
                  height: `${h}%`,
                  animationDelay: `${idx * 70}ms`
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Mic & Text Input Bar */}
      <div className="flex flex-col sm:flex-row gap-2">
        <button
          type="button"
          onClick={toggleMic}
          disabled={isTranscribing}
          className={`px-4 py-3 rounded-lg font-mono text-xs font-bold uppercase tracking-wider border transition flex items-center justify-center gap-2 shrink-0 ${
            isListening
              ? 'bg-rose-500/20 border-rose-400 text-rose-300 animate-pulse'
              : 'bg-emerald-500/15 border-emerald-400/60 text-emerald-300 hover:bg-emerald-500/25'
          }`}
        >
          {isTranscribing
            ? '⏳ Transcribing...'
            : isListening
              ? '⏹ Stop & Capture'
              : '🎙 Tap to Speak'}
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void sendTurn();
            }
          }}
          placeholder={
            lang === 'en'
              ? 'Speak with the mic or type your English sentence here...'
              : 'মাইক্রোফোনে বলুন অথবা এখানে ইংরেজিতে লিখুন...'
          }
          className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400/60"
        />

        <button
          type="button"
          onClick={() => void sendTurn()}
          disabled={isSending || !inputText.trim()}
          className="px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider transition shrink-0"
        >
          {lang === 'en' ? 'Send' : 'পাঠান'}
        </button>
      </div>
    </div>
  );
}

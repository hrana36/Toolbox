'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from '@/locales/i18n';

type ScenarioId = 'daily' | 'interview' | 'ielts' | 'office';
type FeedbackMode = 'gentle' | 'coach';
type LevelId = 'beginner' | 'intermediate' | 'advanced';
type MicEngine = 'browser' | 'whisper';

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
  const [feedbackMode, setFeedbackMode] = useState<FeedbackMode>('gentle');
  const [level, setLevel] = useState<LevelId>('beginner');
  const [micEngine, setMicEngine] = useState<MicEngine>('browser');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speechRate, setSpeechRate] = useState<0.85 | 1>(1);
  const [neuralVoice, setNeuralVoice] = useState<NeuralVoiceId>('en-US-AriaNeural');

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
  }, [messages, sessionSummary]);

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

  const speakWithBrowserFallback = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = speechRate;
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.startsWith('en') && /natural|google|aria|jenny|zira/i.test(v.name)) ||
      voices.find((v) => v.lang.startsWith('en'));
    if (preferredVoice) utterance.voice = preferredVoice;
    window.speechSynthesis.speak(utterance);
  };

  const speakText = async (text: string) => {
    const clean = text.trim();
    if (typeof window === 'undefined' || !clean) return;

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
          speakWithBrowserFallback(clean);
          return;
        }
        const blob = await res.blob();
        audioUrl = URL.createObjectURL(blob);
        audioUrlCacheRef.current.set(cacheKey, audioUrl);
      }

      const audio = new Audio(audioUrl);
      activeAudioRef.current = audio;
      await audio.play();
    } catch {
      speakWithBrowserFallback(clean);
    }
  };

  const resetSession = (nextScenario: ScenarioId) => {
    setScenario(nextScenario);
    setSessionSummary(null);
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

  const sendTurn = async (textOverride?: string) => {
    const content = (textOverride ?? inputText).trim();
    if (!content || isSending) return;

    const userMsg: TurnMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: content
    };
    const nextHistory = [...messages, userMsg];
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
      if (autoSpeak) void speakText(aiMsg.text);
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
        setInputText(latestTranscript.trim());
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
            setInputText((prev) => (prev ? `${prev} ${data.text}` : data.text));
            setStatusNote('');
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

  const userTurns = messages.filter((m) => m.role === 'user').length;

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

  return (
    <div className="space-y-5 animate-[fadeIn_0.3s_ease-out]">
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
                  ? 'Finish & Get Feedback'
                  : 'ফিডব্যাক দেখুন'}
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
            <select
              value={neuralVoice}
              onChange={(e) => setNeuralVoice(e.target.value as NeuralVoiceId)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-[11px] font-mono text-cyan-300 focus:outline-none focus:border-cyan-400/50"
            >
              {NEURAL_VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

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

        {sessionSummary && (
          <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-lg p-3.5 text-xs text-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono font-bold text-emerald-400 uppercase">
                📊 {lang === 'en' ? 'Session Feedback Summary' : 'আজকের প্র্যাকটিস মূল্যায়ন'}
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
            <div className="whitespace-pre-line">{sessionSummary}</div>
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

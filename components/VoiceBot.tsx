'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trash2, VolumeX, AlertCircle,
  BookOpen, Zap, TrendingUp, HelpCircle, Rocket, UserCheck, Code2, Bot,
} from 'lucide-react';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { ChatMessage } from './ChatMessage';
import { TypingIndicator } from './TypingIndicator';
import { Waveform } from './Waveform';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import type { Message, BotStatus, HistoryEntry } from '@/types';

const CHIPS = [
  { Icon: BookOpen,   label: 'Life story',    q: 'What should we know about your life story?' },
  { Icon: Zap,        label: 'Superpower',    q: "What's your #1 superpower?" },
  { Icon: TrendingUp, label: 'Growth areas',  q: "What are your top 3 areas you'd like to grow in?" },
  { Icon: HelpCircle, label: 'Misconception', q: 'What misconception do people have about you?' },
  { Icon: Rocket,     label: 'Why 100x',      q: 'Why do you want to join 100x.inc?' },
  { Icon: UserCheck,  label: 'Hire me',       q: 'Why should we hire you?' },
  { Icon: Code2,      label: 'Projects',      q: "Tell me about a project you've built." },
  { Icon: Bot,        label: 'AI Agents',     q: "What's your experience with AI agents?" },
];

const SUGGESTION_CARDS = [
  { label: 'Life story',    q: 'What should we know about your life story?',        desc: 'Background & journey' },
  { label: 'Superpower',    q: "What's your #1 superpower?",                        desc: 'Core strength' },
  { label: 'Growth areas',  q: "What are your top 3 areas you'd like to grow in?",  desc: "Where I'm heading" },
  { label: 'Projects',      q: "Tell me about a project you've built.",              desc: 'Technical work' },
  { label: 'AI Agents',     q: "What's your experience with AI agents?",             desc: 'AI expertise' },
  { label: 'Hire me',       q: 'Why should we hire you?',                           desc: 'Value proposition' },
];

const SKILLS = ['Python', 'TypeScript', 'React', 'Node.js', 'LLMs', 'AI Agents', 'OpenAI', 'Gemini'];

const STATUS_META: Record<BotStatus, { badge: 'default' | 'listening' | 'thinking' | 'speaking'; label: string; dot: string }> = {
  idle:      { badge: 'default',   label: 'Ready',      dot: 'bg-slate-400' },
  listening: { badge: 'listening', label: 'Listening…', dot: 'bg-red-500 animate-ping' },
  thinking:  { badge: 'thinking',  label: 'Thinking…',  dot: 'bg-blue-500 animate-pulse' },
  speaking:  { badge: 'speaking',  label: 'Speaking…',  dot: 'bg-green-500 animate-pulse' },
};

const PREFERRED_VOICES = [
  'Microsoft Brian Online (Natural) - English (United States)',
  'Microsoft Andrew Online (Natural) - English (United States)',
  'Microsoft Andrew - English (United States)',
  'Google UK English Male',
  'Microsoft David - English (United States)',
];

function fmtSecs(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function MicSVG({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="2" width="6" height="11" rx="3" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  );
}

/* ════════════════════════════════════════════ */
export function VoiceBot() {
  const [messages,       setMessages]       = useState<Message[]>([]);
  const [isThinking,     setIsThinking]     = useState(false);
  const [isSpeaking,     setIsSpeaking]     = useState(false);
  const [speakingBotId,  setSpeakingBotId]  = useState<string | null>(null);
  const [speakElapsed,   setSpeakElapsed]   = useState(0);
  const [apiError,       setApiError]       = useState<string | null>(null);
  const [recordingSecs,  setRecordingSecs]  = useState(0);

  const historyRef         = useRef<HistoryEntry[]>([]);
  const chatEndRef         = useRef<HTMLDivElement>(null);
  const activeSentencesRef = useRef(0);
  const currentBotIdRef    = useRef<string | null>(null);
  const speakTimerRef      = useRef<ReturnType<typeof setInterval> | null>(null);
  const speakStartRef      = useRef<number>(0);

  /* ── Speaking state tracking ── */
  function startSpeakTracking(botId: string) {
    setSpeakingBotId(botId);
    setSpeakElapsed(0);
    speakStartRef.current = Date.now();
    if (speakTimerRef.current) clearInterval(speakTimerRef.current);
    speakTimerRef.current = setInterval(() => {
      setSpeakElapsed(Math.floor((Date.now() - speakStartRef.current) / 1000));
    }, 1000);
  }

  function stopSpeakTracking() {
    setSpeakingBotId(null);
    setSpeakElapsed(0);
    if (speakTimerRef.current) { clearInterval(speakTimerRef.current); speakTimerRef.current = null; }
  }

  function getVoice() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    return (
      PREFERRED_VOICES.map(n => voices.find(v => v.name === n)).find(Boolean) ??
      voices.find(v => v.lang.startsWith('en') && !v.name.toLowerCase().includes('female')) ??
      voices[0] ?? null
    );
  }

  function speakSentence(text: string) {
    if (!text.trim() || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (activeSentencesRef.current === 0) {
      setIsSpeaking(true);
      if (currentBotIdRef.current) startSpeakTracking(currentBotIdRef.current);
    }
    activeSentencesRef.current++;

    const utt = new SpeechSynthesisUtterance(text);
    const voice = getVoice();
    if (voice) utt.voice = voice;
    utt.rate  = 1.15;
    utt.pitch = 0.97;
    utt.onend = utt.onerror = () => {
      activeSentencesRef.current = Math.max(0, activeSentencesRef.current - 1);
      if (activeSentencesRef.current === 0) {
        setIsSpeaking(false);
        stopSpeakTracking();
      }
    };
    window.speechSynthesis.speak(utt);
  }

  const cancelSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    activeSentencesRef.current = 0;
    setIsSpeaking(false);
    stopSpeakTracking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Process message ── */
  const processMessage = useCallback(async (userText: string) => {
    setMessages(prev => [...prev, {
      id: crypto.randomUUID(), role: 'user', content: userText, timestamp: new Date(),
    }]);
    setIsThinking(true);
    setApiError(null);

    const botId = crypto.randomUUID();
    currentBotIdRef.current = botId;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText, history: historyRef.current }),
      });

      const ct = res.headers.get('content-type') ?? '';
      if (!res.ok || ct.includes('application/json')) {
        const data = await res.json();
        throw new Error(data.error ?? 'API error');
      }

      setMessages(prev => [...prev, {
        id: botId, role: 'assistant', content: '', timestamp: new Date(), isStreaming: true,
      }]);
      setIsThinking(false);

      const reader      = res.body!.getReader();
      const decoder     = new TextDecoder();
      let fullText      = '';
      let sentenceBuf   = '';
      const sentenceRx  = /^(.*?[.!?]["'']?)(\s+)/;

      window.speechSynthesis?.cancel();
      activeSentencesRef.current = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        fullText    += chunk;
        sentenceBuf += chunk;

        setMessages(prev => prev.map(m => m.id === botId ? { ...m, content: fullText } : m));

        let match: RegExpExecArray | null;
        while ((match = sentenceRx.exec(sentenceBuf))) {
          speakSentence(match[1]);
          sentenceBuf = sentenceBuf.slice(match[0].length);
        }
      }

      if (sentenceBuf.trim()) speakSentence(sentenceBuf);

      setMessages(prev => prev.map(m => m.id === botId ? { ...m, isStreaming: false } : m));

      historyRef.current = [
        ...historyRef.current,
        { role: 'user' as const,      content: userText },
        { role: 'assistant' as const, content: fullText },
      ].slice(-12);

      /* Background: fetch Groq TTS for replay player */
      void (async () => {
        try {
          const ttsRes = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: fullText }),
          });
          if (ttsRes.ok) {
            const audioUrl = URL.createObjectURL(await ttsRes.blob());
            setMessages(prev => prev.map(m => m.id === botId ? { ...m, audioUrl } : m));
          }
        } catch { /* browser TTS already played — no-op */ }
      })();

    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong.';
      setApiError(msg);
      setIsThinking(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const {
    isListening, isSupported, error: micError, liveTranscript,
    startListening, stopListening,
  } = useSpeechRecognition(processMessage);

  useEffect(() => {
    if (!isListening) { setRecordingSecs(0); return; }
    setRecordingSecs(0);
    const id = setInterval(() => setRecordingSecs(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [isListening]);

  /* Auto-process ?q= URL param */
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) { window.history.replaceState({}, '', '/'); processMessage(decodeURIComponent(q)); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (['INPUT', 'TEXTAREA', 'BUTTON'].includes(tag)) return;
      if (e.code === 'Space' && !e.repeat) { e.preventDefault(); handleMicClick(); }
      if (e.code === 'Escape') { cancelSpeech(); if (isListening) stopListening(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isListening, isSpeaking]);

  useEffect(() => {
    return () => { if (speakTimerRef.current) clearInterval(speakTimerRef.current); };
  }, []);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isThinking]);

  const handleMicClick = () => {
    if (isListening) { stopListening(); return; }
    cancelSpeech();
    startListening();
  };

  const handleSuggestion = (q: string) => {
    if (isThinking || isListening) return;
    cancelSpeech();
    processMessage(q);
  };

  const handleClear = () => {
    cancelSpeech();
    stopListening();
    setMessages(prev => {
      prev.forEach(m => { if (m.audioUrl) try { URL.revokeObjectURL(m.audioUrl); } catch { /* ok */ } });
      return [];
    });
    historyRef.current = [];
    setApiError(null);
  };

  const status: BotStatus = isListening ? 'listening' : isThinking ? 'thinking' : isSpeaking ? 'speaking' : 'idle';
  const { badge: badgeVariant, label: statusLabel, dot: statusDot } = STATUS_META[status];

  return (
    <div className="flex h-screen flex-col bg-slate-50">

      {/* ══ Navbar ══ */}
      <nav className="flex flex-shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <MicSVG size={14} />
          </div>
          <span className="text-sm font-bold text-slate-900">
            VoiceBot <span className="gradient-text">Pro</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 font-mono-label text-[11px] font-semibold text-green-600 ring-1 ring-green-200">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
            Live
          </span>

          <Badge variant={badgeVariant}>
            <span className={`inline-block h-1.5 w-1.5 rounded-full ${statusDot}`} />
            {statusLabel}
          </Badge>

          {messages.length > 0 && (
            <Button variant="ghost" size="icon" onClick={handleClear} className="text-slate-400 hover:text-red-500">
              <Trash2 size={14} />
            </Button>
          )}
        </div>
      </nav>

      {/* ══ Question chips ══ */}
      <div className="flex flex-shrink-0 gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-2.5 scrollbar-hide">
        {CHIPS.map(({ Icon, label, q }) => (
          <button key={q} onClick={() => handleSuggestion(q)} disabled={isThinking || isListening}
            className="flex flex-shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 font-mono-label text-[11px] text-slate-500 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30">
            <Icon size={11} />{label}
          </button>
        ))}
      </div>

      {/* ══ Chat area ══ */}
      <main className="flex-1 overflow-y-auto bg-slate-50" role="log" aria-live="polite">
        {messages.length === 0 && !isThinking ? (
          <EmptyState isSupported={isSupported} onSuggestion={handleSuggestion} disabled={isThinking || isListening} />
        ) : (
          <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
            <AnimatePresence initial={false}>
              {messages.filter(m => !m.isError).map(msg => (
                <ChatMessage
                  key={msg.id}
                  message={msg}
                  isPlaying={speakingBotId === msg.id}
                  speakElapsed={speakingBotId === msg.id ? speakElapsed : 0}
                  onBeforePlay={cancelSpeech}
                />
              ))}
              {isThinking && <TypingIndicator key="typing" />}
            </AnimatePresence>
            <div ref={chatEndRef} />
          </div>
        )}
      </main>

      {/* ══ Error banner ══ */}
      <AnimatePresence>
        {(micError || apiError) && (
          <motion.div role="alert"
            className="mx-4 mb-2 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-600"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <AlertCircle size={13} className="mt-0.5 flex-shrink-0" />
            <span>{micError || apiError}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══ Bottom bar ══ */}
      <div className="flex-shrink-0 border-t border-slate-200 bg-white px-4 pb-4 pt-3">
        <div className="mx-auto max-w-3xl">
          <AnimatePresence mode="wait">

            {/* RECORDING */}
            {isListening && (
              <motion.div key="recording"
                className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                <motion.button onClick={handleMicClick} aria-label="Stop recording"
                  className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-red-500 text-white"
                  animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}>
                  <MicSVG size={16} />
                </motion.button>
                {liveTranscript
                  ? <span className="flex-1 truncate text-sm text-red-500">{liveTranscript}…</span>
                  : <Waveform isAnimating variant="red" barCount={22} height={28} />}
                <span className="flex-shrink-0 font-mono-label text-sm font-semibold text-red-400">
                  {fmtSecs(recordingSecs)}
                </span>
              </motion.div>
            )}

            {/* SPEAKING */}
            {!isListening && isSpeaking && (
              <motion.div key="speaking"
                className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3"
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-green-500 text-white">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                </div>
                <Waveform isAnimating variant="green" barCount={22} height={28} />
                <Button variant="outline" size="sm" onClick={cancelSpeech}
                  className="flex-shrink-0 border-green-200 text-green-600 hover:bg-green-100">
                  <VolumeX size={12} /> Stop
                </Button>
              </motion.div>
            )}

            {/* IDLE / THINKING */}
            {!isListening && !isSpeaking && (
              <motion.div key="idle"
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
                  isThinking ? 'border-blue-200 bg-blue-50' : 'border-slate-200 bg-white shadow-sm'
                }`}
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                <motion.button onClick={handleMicClick} disabled={isThinking} aria-label="Start recording"
                  className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-white transition-all disabled:opacity-40 ${
                    isThinking ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                  whileHover={!isThinking ? { scale: 1.06 } : {}}
                  whileTap={!isThinking ? { scale: 0.94 } : {}}>
                  {isThinking
                    ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
                    : <MicSVG size={16} />}
                </motion.button>

                <Waveform isAnimating={false} variant="slate" barCount={22} height={26} />

                {messages.length > 0 && (
                  <Button variant="outline" size="sm" onClick={handleClear} className="ml-auto flex-shrink-0 text-slate-400">
                    <Trash2 size={12} /><span className="hidden sm:inline">Clear</span>
                  </Button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <p className="mt-2 text-center font-mono-label text-[10px] text-slate-400">
            <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-slate-500">Space</kbd>
            {' '}mic ·{' '}
            <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-slate-500">Esc</kbd>
            {' '}stop
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Empty state ── */
function EmptyState({ isSupported, onSuggestion, disabled }: {
  isSupported: boolean; onSuggestion: (q: string) => void; disabled: boolean;
}) {
  return (
    <motion.div className="flex h-full flex-col items-center justify-center px-4 py-10"
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="w-full max-w-2xl">

        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-black text-white shadow-lg">
            P
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Preetham Nandyala</h1>
          <p className="mt-1 font-mono-label text-xs uppercase tracking-widest text-slate-400">
            Full Stack Developer · AI Engineer
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {SKILLS.map(s => (
              <span key={s} className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono-label text-[11px] text-slate-600 shadow-sm">
                {s}
              </span>
            ))}
          </div>
        </div>

        <p className="mb-4 text-center text-sm text-slate-500">Ask me anything</p>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {SUGGESTION_CARDS.map(({ label, q, desc }) => (
            <button key={q} onClick={() => onSuggestion(q)} disabled={disabled}
              className="group rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all hover:border-blue-300 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-30">
              <p className="text-sm font-semibold text-slate-800 group-hover:text-blue-700">{label}</p>
              <p className="mt-0.5 font-mono-label text-[10px] text-slate-400">{desc}</p>
            </button>
          ))}
        </div>

        {!isSupported && (
          <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-700">
            <AlertCircle size={13} className="mt-0.5 flex-shrink-0" />
            Voice input requires Chrome or Edge. Tap any card above to use text instead.
          </div>
        )}
      </div>
    </motion.div>
  );
}

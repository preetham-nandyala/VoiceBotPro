'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Trash2 } from 'lucide-react';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { ChatMessage } from './ChatMessage';
import { TypingIndicator } from './TypingIndicator';
import { Waveform } from './Waveform';
import type { Message, HistoryEntry } from '@/types';

const TOPICS = [
  { label: 'My background',    q: 'Tell me about your background and life story.' },
  { label: 'Projects',         q: 'Tell me about the projects you have built.' },
  { label: 'Technical skills', q: 'What are your technical skills and tech stack?' },
  { label: 'AI knowledge',     q: "What's your experience with AI, LLMs and AI agents?" },
  { label: 'Career goals',     q: 'What are your career goals and why do you want to join 100x.inc?' },
];

const PREFERRED_VOICES = [
  'Microsoft Brian Online (Natural) - English (United States)',
  'Microsoft Andrew Online (Natural) - English (United States)',
  'Microsoft Andrew - English (United States)',
  'Google UK English Male',
  'Microsoft David - English (United States)',
];

function getVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    PREFERRED_VOICES.map(n => voices.find(v => v.name === n)).find(Boolean) ??
    voices.find(v => v.lang.startsWith('en') && !v.name.toLowerCase().includes('female')) ??
    voices[0] ?? null
  );
}

function MicIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="2" width="6" height="11" rx="3" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <rect x="4" y="4" width="16" height="16" rx="2" />
    </svg>
  );
}

/* ════════════════════════════════════════════ */
export function VoiceBot() {
  const [messages,      setMessages]      = useState<Message[]>([]);
  const [isThinking,    setIsThinking]    = useState(false);
  const [isSpeaking,    setIsSpeaking]    = useState(false);
  const [speakingBotId, setSpeakingBotId] = useState<string | null>(null);
  const [error,         setError]         = useState<string | null>(null);

  const historyRef         = useRef<HistoryEntry[]>([]);
  const chatEndRef         = useRef<HTMLDivElement>(null);
  const activeSentencesRef = useRef(0);
  const currentBotIdRef    = useRef<string | null>(null);

  /* ── TTS helpers ── */
  function speakSentence(text: string) {
    if (!text.trim() || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (activeSentencesRef.current === 0) {
      setIsSpeaking(true);
      if (currentBotIdRef.current) setSpeakingBotId(currentBotIdRef.current);
    }
    activeSentencesRef.current++;
    const utt   = new SpeechSynthesisUtterance(text);
    const voice = getVoice();
    if (voice) utt.voice = voice;
    utt.rate  = 1.15;
    utt.pitch = 0.97;
    utt.onend = utt.onerror = () => {
      activeSentencesRef.current = Math.max(0, activeSentencesRef.current - 1);
      if (activeSentencesRef.current === 0) {
        setIsSpeaking(false);
        setSpeakingBotId(null);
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
    setSpeakingBotId(null);
  }, []);

  /* ── Process message ── */
  const processMessage = useCallback(async (userText: string) => {
    setMessages(prev => [...prev, {
      id: crypto.randomUUID(), role: 'user', content: userText, timestamp: new Date(),
    }]);
    setIsThinking(true);
    setError(null);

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

      const reader     = res.body!.getReader();
      const decoder    = new TextDecoder();
      let fullText     = '';
      let sentenceBuf  = '';

      window.speechSynthesis?.cancel();
      activeSentencesRef.current = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk  = decoder.decode(value, { stream: true });
        fullText    += chunk;
        sentenceBuf += chunk;
        setMessages(prev => prev.map(m => m.id === botId ? { ...m, content: fullText } : m));

        let match: RegExpExecArray | null;
        while ((match = /^(.*?[.!?]["'']?)(\s+)/.exec(sentenceBuf))) {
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

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setIsThinking(false);
      setMessages(prev => prev.filter(m => m.id !== botId));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { isListening, isSupported, error: micError, liveTranscript, startListening, stopListening } =
    useSpeechRecognition(processMessage);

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
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) { window.history.replaceState({}, '', '/'); processMessage(decodeURIComponent(q)); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleMicClick = () => {
    if (isListening) { stopListening(); return; }
    cancelSpeech();
    startListening();
  };

  const handleTopic = (q: string) => {
    if (isThinking || isListening) return;
    cancelSpeech();
    processMessage(q);
  };

  const handleClear = () => {
    cancelSpeech();
    stopListening();
    setMessages([]);
    historyRef.current = [];
    setError(null);
  };

  const hasMessages = messages.filter(m => !m.isError).length > 0 || isThinking;

  /* ── Shared mic button ── */
  const MicButton = ({ large = false }: { large?: boolean }) => (
    <motion.button
      onClick={handleMicClick}
      disabled={isThinking}
      aria-label={isListening ? 'Stop recording' : 'Start recording'}
      className={`relative flex items-center justify-center rounded-full text-white shadow-lg transition-colors disabled:opacity-40 ${
        large ? 'h-20 w-20' : 'h-16 w-16'
      } ${
        isListening  ? 'bg-red-500 shadow-red-200' :
        isSpeaking   ? 'bg-green-500 shadow-green-200' :
                       'bg-blue-600 shadow-blue-200 hover:bg-blue-700'
      }`}
      whileHover={!isThinking ? { scale: 1.06 } : {}}
      whileTap={!isThinking ? { scale: 0.94 } : {}}
    >
      {isListening && (
        <motion.span className="absolute inset-0 rounded-full bg-red-500 opacity-40"
          animate={{ scale: [1, 1.6, 1], opacity: [0.4, 0, 0.4] }}
          transition={{ duration: 1.4, repeat: Infinity }} />
      )}
      {isThinking
        ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
        : <MicIcon size={large ? 28 : 22} />}
    </motion.button>
  );

  /* ══════════════════════════════ HERO ══════════════════════════════ */
  if (!hasMessages) {
    return (
      <div className="flex h-screen flex-col items-center justify-between bg-slate-50 px-6 py-8">

        {/* Top bar */}
        <div className="flex w-full max-w-sm items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
              <MicIcon size={13} />
            </div>
            <span className="text-sm font-bold text-slate-800">VoiceBot <span className="gradient-text">Pro</span></span>
          </div>
          {!isSupported && (
            <span className="font-mono-label text-[10px] text-amber-500">Use Chrome/Edge</span>
          )}
        </div>

        {/* Hero */}
        <motion.div className="flex w-full max-w-sm flex-col items-center gap-7 text-center"
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>

          {/* Avatar */}
          <div className="relative">
            <div className="h-24 w-24 overflow-hidden rounded-full ring-4 ring-white shadow-xl">
              <Image src="/preetham.png" alt="Preetham" width={96} height={96} className="h-full w-full object-cover" priority />
            </div>
            <span className="absolute bottom-1.5 right-1.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-green-500" />
          </div>

          {/* Heading */}
          <div className="space-y-1">
            <h1 className="text-xl font-bold leading-tight text-slate-900">
              Preetham AI Voice<br />Interview Bot
            </h1>
            <p className="text-sm text-slate-500">Talk with my AI assistant using your voice.</p>
          </div>

          {/* Topics */}
          <div className="w-full">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">Ask about</p>
            <div className="flex flex-col gap-2">
              {TOPICS.map(({ label, q }) => (
                <button key={label} onClick={() => handleTopic(q)}
                  disabled={isThinking || isListening}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-medium text-slate-700 shadow-sm transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40">
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Mic */}
          <div className="flex flex-col items-center gap-2.5">
            {isListening && (
              <div className="w-40">
                <Waveform isAnimating variant="red" barCount={22} height={28} />
              </div>
            )}
            {isListening && liveTranscript && (
              <p className="max-w-[200px] truncate text-xs italic text-slate-500">"{liveTranscript}…"</p>
            )}
            <MicButton large />
            <p className="text-xs text-slate-400">
              {isListening ? 'Listening — tap to stop' : 'Tap the mic to speak'}
            </p>
          </div>
        </motion.div>

        {/* Errors + hint */}
        <div className="flex flex-col items-center gap-1">
          {(micError || error) && <p className="text-xs text-red-500">{micError || error}</p>}
          <p className="font-mono-label text-[10px] text-slate-300">
            <kbd className="rounded border border-slate-200 bg-slate-100 px-1">Space</kbd> mic ·{' '}
            <kbd className="rounded border border-slate-200 bg-slate-100 px-1">Esc</kbd> stop
          </p>
        </div>
      </div>
    );
  }

  /* ══════════════════════════════ CHAT ══════════════════════════════ */
  return (
    <div className="flex h-screen flex-col bg-slate-50">

      {/* Navbar */}
      <nav className="flex flex-shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 overflow-hidden rounded-full ring-2 ring-blue-100">
            <Image src="/preetham.png" alt="Preetham" width={32} height={32} className="h-full w-full object-cover" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Preetham</p>
            <p className={`font-mono-label text-[10px] ${
              isListening ? 'text-red-500' : isSpeaking ? 'text-green-500' : isThinking ? 'text-blue-500' : 'text-slate-400'
            }`}>
              {isListening ? '● Listening…' : isSpeaking ? '● Speaking…' : isThinking ? '● Thinking…' : '○ Ready'}
            </p>
          </div>
        </div>
        <button onClick={handleClear} aria-label="New conversation"
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500">
          <Trash2 size={13} /> New
        </button>
      </nav>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto" role="log" aria-live="polite">
        <div className="mx-auto max-w-xl space-y-4 px-4 py-6">
          <AnimatePresence initial={false}>
            {messages.filter(m => !m.isError).map(msg => (
              <ChatMessage key={msg.id} message={msg} isPlaying={speakingBotId === msg.id} />
            ))}
            {isThinking && <TypingIndicator key="typing" />}
          </AnimatePresence>
          <div ref={chatEndRef} />
        </div>
      </main>

      {/* Error */}
      <AnimatePresence>
        {(micError || error) && (
          <motion.p role="alert" className="mx-4 mb-1 text-center text-xs text-red-500"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {micError || error}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Bottom mic bar */}
      <div className="flex-shrink-0 border-t border-slate-200 bg-white pb-6 pt-4">
        <div className="flex flex-col items-center gap-3">

          {/* Waveform when active */}
          <AnimatePresence>
            {(isListening || isSpeaking) && (
              <motion.div className="w-52"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Waveform isAnimating variant={isListening ? 'red' : 'green'} barCount={30} height={32} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Live transcript */}
          {isListening && liveTranscript && (
            <p className="max-w-xs truncate text-center text-xs italic text-slate-500">"{liveTranscript}…"</p>
          )}

          {/* Mic + stop side by side */}
          <div className="flex items-center gap-5">
            {isSpeaking && (
              <motion.button onClick={cancelSpeech} aria-label="Stop speaking"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-500"
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}>
                <StopIcon />
              </motion.button>
            )}
            <MicButton />
          </div>

          <p className="font-mono-label text-[10px] text-slate-400">
            {isListening ? 'Tap to stop' : isSpeaking ? 'Bot is speaking…' : 'Tap to speak'}
          </p>
        </div>
      </div>
    </div>
  );
}

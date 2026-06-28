'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Phone, Github, Linkedin,
  Mic, Play, Pause, Square, Award, ChevronDown, ChevronUp,
} from 'lucide-react';

/* ────────────────── Data ────────────────── */

const CONTACT = {
  email:    'nandyala.preetham755@gmail.com',
  phone:    '+91 7989408042',
  linkedin: 'https://linkedin.com/in/nandyala-preetham',
  github:   'https://github.com/nandyalapreetham',
};

const OBJECTIVE =
  'Aspiring AI and Full Stack Developer passionate about building scalable, user-friendly, and AI-powered applications. I enjoy solving real-world problems through software and continuously learning new technologies. My goal is to contribute to innovative products while growing into a skilled AI engineer capable of designing production-ready intelligent systems.';

const SKILLS_INLINE = [
  { label: 'Languages',  items: ['Java', 'Python', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3'] },
  { label: 'Frontend',   items: ['React.js', 'Next.js', 'Tailwind CSS', 'ShadCN UI', 'Bootstrap'] },
  { label: 'Backend',    items: ['Node.js', 'Express.js', 'REST APIs', 'JWT Authentication'] },
  { label: 'Databases',  items: ['MongoDB', 'MySQL', 'PostgreSQL'] },
  { label: 'AI & GenAI', items: ['OpenAI API', 'Gemini API', 'Prompt Engineering', 'AI Chatbots', 'Voice Bots', 'AI Agents'] },
  { label: 'Tools',      items: ['Git', 'GitHub', 'Postman', 'VS Code', 'Vercel'] },
];

const PROJECTS = [
  {
    name:    'SmartChat AI',
    sub:     'AI-Powered Chatbot',
    year:    '2025',
    tech:    ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'OpenAI API'],
    accent:  'border-l-blue-500',
    dot:     'bg-blue-500',
    tagBg:   'bg-blue-50 text-blue-700 ring-blue-200',
    bullets: [
      'Built an AI-powered chatbot using Large Language Models to understand user queries and generate intelligent responses.',
      'Implemented secure JWT authentication and persistent conversation management.',
      'Responsive UI with real-time streaming responses and chat history.',
    ],
  },
  {
    name:    'StayEasy',
    sub:     'Full-Stack Booking Platform',
    year:    '2025',
    tech:    ['Node.js', 'Express.js', 'MongoDB', 'EJS', 'JWT'],
    accent:  'border-l-emerald-500',
    dot:     'bg-emerald-500',
    tagBg:   'bg-emerald-50 text-emerald-700 ring-emerald-200',
    bullets: [
      'Developed a full-stack accommodation booking platform inspired by Airbnb.',
      'Users can browse listings, create accounts, manage properties, and securely authenticate.',
      'Features: CRUD operations, image uploads, and complete booking management.',
    ],
  },
  {
    name:    'ProConnect',
    sub:     'Professional Social Media Platform',
    year:    '2025',
    tech:    ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.IO', 'Redux Toolkit'],
    accent:  'border-l-violet-500',
    dot:     'bg-violet-500',
    tagBg:   'bg-violet-50 text-violet-700 ring-violet-200',
    bullets: [
      'Built a LinkedIn-inspired platform for professional networking with posts, comments, likes, and connection requests.',
      'Real-time one-to-one messaging using Socket.IO for low-latency persistent communication.',
      'State management via Redux Toolkit with optimised API calls and notifications.',
    ],
  },
  {
    name:    'Spotify Clone',
    sub:     'Music Player UI',
    year:    '2024',
    tech:    ['HTML', 'CSS', 'JavaScript'],
    accent:  'border-l-green-500',
    dot:     'bg-green-500',
    tagBg:   'bg-green-50 text-green-700 ring-green-200',
    bullets: [
      'Responsive front-end clone of Spotify with a fully interactive music player UI.',
      'Implemented playlist interface, navigation, and media controls with vanilla JavaScript.',
    ],
  },
  {
    name:    'Simon Says Game',
    sub:     'Memory Game',
    year:    '2024',
    tech:    ['HTML', 'CSS', 'JavaScript'],
    accent:  'border-l-orange-500',
    dot:     'bg-orange-500',
    tagBg:   'bg-orange-50 text-orange-700 ring-orange-200',
    bullets: [
      'Browser-based memory game where users repeat increasingly complex colour sequences.',
      'Improved understanding of DOM manipulation, event handling, and game loop logic.',
    ],
  },
];

const EDUCATION = [
  { degree: 'B.Tech — Computer Science & Engineering', school: 'Lovely Professional University', score: 'CGPA 6.98', year: '2026' },
  { degree: 'Intermediate (MPC)',                      school: 'Narayana Junior College, Hyderabad', score: '900 / 1000', year: '2019' },
  { degree: 'Class X (SSC)',                           school: 'National High School',               score: 'CGPA 8.8',  year: '2017' },
];

const CERTS = [
  {
    name:   'TalentSprint GenAI Cohort',
    issuer: 'TalentSprint',
    period: '2025 – 2026',
    desc:   'Generative AI, Prompt Engineering, AI Applications, and Large Language Models.',
  },
  {
    name:   'Full Stack Web Development (MERN)',
    issuer: 'Apna College',
    period: '2025',
    desc:   'End-to-end MERN stack — APIs, backend systems, and database integration.',
  },
  {
    name:   'Java Programming — Beginner to Advanced',
    issuer: 'Apna College',
    period: '2023',
    desc:   'Core Java, OOP, and problem-solving foundations.',
  },
];

const ACADEMIC = ['OOP', 'Data Structures', 'Algorithms', 'DBMS', 'Operating Systems', 'Computer Networks', 'SQL', 'REST APIs'];
const STRENGTHS = ['Quick learner', 'Problem-solving', 'Self-motivated', 'Adaptable', 'Team player', 'Curious about AI', 'Strong debugging'];

/* ────────────────── TTS helpers ────────────────── */

const PREFERRED_VOICES = [
  'Microsoft Brian Online (Natural) - English (United States)',
  'Microsoft Andrew Online (Natural) - English (United States)',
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

function MicSVG({ size = 13 }: { size?: number }) {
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

function SectionLabel({ num, title }: { num: string; title: string }) {
  return (
    <div className="mb-6 flex items-baseline gap-3">
      <span className="font-mono-label text-[11px] font-bold text-blue-600 tracking-widest">{num}</span>
      <div className="flex-1 border-t border-slate-200" />
      <span className="font-mono-label text-[11px] font-bold uppercase tracking-widest text-slate-400">{title}</span>
    </div>
  );
}

/* ────────────────── Page ────────────────── */

export default function ProfilePage() {
  const [expanded,      setExpanded]      = useState<string | null>(null);
  const [isNarrating,   setIsNarrating]   = useState(false);
  const [isPaused,      setIsPaused]      = useState(false);
  const [narrationText, setNarrationText] = useState('');

  const uttQueueRef    = useRef<SpeechSynthesisUtterance[]>([]);
  const sentBufRef     = useRef('');
  const readerRef      = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);
  const isNarratingRef = useRef(false);

  const speakSentence = useCallback((text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const voice = getVoice();
    const utt   = new SpeechSynthesisUtterance(text);
    if (voice) utt.voice = voice;
    utt.rate  = 1.15;
    utt.pitch = 0.97;
    utt.onerror = () => { /* ignore */ };
    uttQueueRef.current.push(utt);
    window.speechSynthesis.speak(utt);
  }, []);

  const flushSentence = useCallback((buf: string) => {
    const trimmed = buf.trim();
    if (trimmed.length > 4) speakSentence(trimmed);
  }, [speakSentence]);

  const stopNarration = useCallback(() => {
    isNarratingRef.current = false;
    setIsNarrating(false);
    setIsPaused(false);
    readerRef.current?.cancel().catch(() => { /* ignore */ });
    readerRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    uttQueueRef.current = [];
    sentBufRef.current  = '';
  }, []);

  const togglePause = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isPaused) { window.speechSynthesis.resume(); setIsPaused(false); }
    else          { window.speechSynthesis.pause();  setIsPaused(true);  }
  }, [isPaused]);

  const startNarration = useCallback(async () => {
    if (isNarrating) { stopNarration(); return; }
    stopNarration();
    setIsNarrating(true);
    isNarratingRef.current = true;
    setNarrationText('');
    sentBufRef.current = '';

    try {
      const res = await fetch('/api/narrate', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({}),
      });
      if (!res.ok || !res.body) throw new Error('Narration failed');

      const reader  = res.body.getReader();
      readerRef.current = reader;
      const decoder = new TextDecoder();
      let fullText  = '';

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
      }

      while (isNarratingRef.current) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullText   += chunk;
        sentBufRef.current += chunk;
        setNarrationText(fullText);

        const sentenceRx = /^(.*?[.!?]["'']?)(\s+)/;
        let m: RegExpExecArray | null;
        while ((m = sentenceRx.exec(sentBufRef.current))) {
          flushSentence(m[1]);
          sentBufRef.current = sentBufRef.current.slice(m[0].length);
        }
      }

      if (sentBufRef.current.trim()) flushSentence(sentBufRef.current);

      const pollEnd = () => {
        if (!isNarratingRef.current) return;
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          setTimeout(pollEnd, 300);
        } else {
          setIsNarrating(false);
          isNarratingRef.current = false;
        }
      };
      setTimeout(pollEnd, 300);

    } catch {
      setIsNarrating(false);
      isNarratingRef.current = false;
    }
  }, [isNarrating, stopNarration, flushSentence]);

  useEffect(() => () => { stopNarration(); }, [stopNarration]);

  const TALK_URL = `/?q=${encodeURIComponent('Please walk me through your complete profile — introduce yourself, talk about your top projects, and tell me what kind of opportunities you are looking for.')}`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* ══ Nav ══ */}
      <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-70">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
              <MicSVG size={12} />
            </div>
            <span className="text-sm font-bold text-slate-900">
              VoiceBot <span className="gradient-text">Pro</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link href="/"
              className="hidden sm:flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 font-mono-label text-[11px] text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-800">
              Voice Chat
            </Link>
            <Link href={TALK_URL}
              className="flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-1.5 font-mono-label text-[11px] font-semibold text-white transition-colors hover:bg-blue-700">
              <MicSVG size={11} /> Talk to Me
            </Link>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16">

        {/* ══ Hero ══ */}
        <section className="mb-16">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">

            {/* Avatar */}
            <div className="flex-shrink-0">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-blue-600 text-4xl font-black text-white shadow-lg sm:h-28 sm:w-28">
                P
              </div>
            </div>

            {/* Info */}
            <div className="flex-1">
              <p className="mb-1 font-mono-label text-[11px] uppercase tracking-[0.2em] text-blue-600">
                Available for work
              </p>
              <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
                Preetham<br />
                <span className="text-slate-400">Nandyala</span>
              </h1>
              <p className="mt-2 text-sm font-medium text-slate-500">
                Full Stack Developer &nbsp;·&nbsp; AI Engineer
              </p>

              {/* Contact */}
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
                <a href={`mailto:${CONTACT.email}`}
                  className="flex items-center gap-1.5 font-mono-label text-[11px] text-slate-400 transition-colors hover:text-blue-600">
                  <Mail size={11} /> {CONTACT.email}
                </a>
                <span className="flex items-center gap-1.5 font-mono-label text-[11px] text-slate-400">
                  <Phone size={11} /> {CONTACT.phone}
                </span>
                <a href={CONTACT.linkedin} target="_blank" rel="noreferrer"
                  className="flex items-center gap-1.5 font-mono-label text-[11px] text-slate-400 transition-colors hover:text-blue-600">
                  <Linkedin size={11} /> LinkedIn
                </a>
                <a href={CONTACT.github} target="_blank" rel="noreferrer"
                  className="flex items-center gap-1.5 font-mono-label text-[11px] text-slate-400 transition-colors hover:text-slate-900">
                  <Github size={11} /> GitHub
                </a>
              </div>

              {/* CTAs */}
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button onClick={startNarration}
                  className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold shadow-sm transition-all ${
                    isNarrating
                      ? 'bg-red-500 text-white hover:bg-red-600'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}>
                  {isNarrating ? <Square size={13} /> : <Play size={13} />}
                  {isNarrating ? 'Stop' : 'Listen to Profile'}
                </button>

                {isNarrating && (
                  <button onClick={togglePause}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition-all hover:bg-slate-50">
                    {isPaused ? <Play size={13} /> : <Pause size={13} />}
                    {isPaused ? 'Resume' : 'Pause'}
                  </button>
                )}

                <Link href={TALK_URL}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700">
                  <MicSVG size={13} /> Talk to Me
                </Link>
              </div>
            </div>
          </div>

          {/* Narration player */}
          <AnimatePresence>
            {isNarrating && (
              <motion.div
                className="mt-6 overflow-hidden rounded-xl border border-blue-200 bg-blue-50 px-5 py-4"
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.22 }}>
                <div className="mb-2 flex items-center gap-2">
                  <motion.span className="h-2 w-2 rounded-full bg-blue-500"
                    animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 0.8, repeat: Infinity }} />
                  <span className="font-mono-label text-[11px] font-semibold text-blue-600">
                    Profile narration playing
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-700">
                  {narrationText}
                  <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse rounded-full bg-blue-500 align-middle" />
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* ══ Two-column layout ══ */}
        <div className="grid gap-12 lg:grid-cols-5">

          {/* ── Main column (3/5) ── */}
          <div className="space-y-12 lg:col-span-3">

            {/* 01 / ABOUT */}
            <section>
              <SectionLabel num="01" title="About" />
              <p className="text-base leading-loose text-slate-600">{OBJECTIVE}</p>
            </section>

            {/* 02 / PROJECTS */}
            <section>
              <SectionLabel num="02" title="Projects" />
              <div className="space-y-3">
                {PROJECTS.map((p) => (
                  <div key={p.name}
                    className={`overflow-hidden rounded-xl border-l-2 border border-slate-200 bg-white shadow-sm ${p.accent}`}>
                    <button
                      className="flex w-full items-center justify-between px-5 py-4 text-left"
                      onClick={() => setExpanded(expanded === p.name ? null : p.name)}>
                      <div className="flex items-center gap-3">
                        <span className={`h-2 w-2 flex-shrink-0 rounded-full ${p.dot}`} />
                        <div>
                          <span className="text-sm font-bold text-slate-800">{p.name}</span>
                          <span className="ml-2 font-mono-label text-[11px] text-slate-400">{p.sub}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="hidden font-mono-label text-[10px] text-slate-400 sm:block">{p.year}</span>
                        {expanded === p.name
                          ? <ChevronUp size={14} className="text-slate-400" />
                          : <ChevronDown size={14} className="text-slate-300" />}
                      </div>
                    </button>

                    <AnimatePresence>
                      {expanded === p.name && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
                          className="px-5 pb-5">
                          <ul className="mb-4 space-y-2">
                            {p.bullets.map((b, i) => (
                              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600">
                                <span className="mt-2 h-1 w-1 flex-shrink-0 rounded-full bg-slate-300" />
                                {b}
                              </li>
                            ))}
                          </ul>
                          <div className="flex flex-wrap gap-1.5">
                            {p.tech.map(t => (
                              <span key={t}
                                className={`rounded-full px-2.5 py-0.5 font-mono-label text-[10px] ring-1 ${p.tagBg}`}>
                                {t}
                              </span>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </section>

            {/* 03 / SKILLS */}
            <section>
              <SectionLabel num="03" title="Skills" />
              <div className="space-y-4">
                {SKILLS_INLINE.map(({ label, items }) => (
                  <div key={label} className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                    <span className="w-24 flex-shrink-0 font-mono-label text-[11px] font-bold uppercase tracking-widest text-slate-400">
                      {label}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map(item => (
                        <span key={item}
                          className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono-label text-[11px] text-slate-700 shadow-sm">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 04 / ACADEMIC */}
            <section>
              <SectionLabel num="04" title="Academic Knowledge" />
              <div className="flex flex-wrap gap-2">
                {ACADEMIC.map(item => (
                  <span key={item}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 font-mono-label text-[11px] text-slate-600 shadow-sm">
                    {item}
                  </span>
                ))}
              </div>
            </section>
          </div>

          {/* ── Side column (2/5) ── */}
          <div className="space-y-10 lg:col-span-2">

            {/* 05 / EDUCATION */}
            <section>
              <SectionLabel num="05" title="Education" />
              <div className="space-y-5">
                {EDUCATION.map((e, i) => (
                  <div key={i} className="relative pl-4">
                    {i < EDUCATION.length - 1 && (
                      <div className="absolute bottom-0 left-[5px] top-5 w-px bg-slate-200" />
                    )}
                    <div className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-blue-500 bg-white" />
                    <p className="text-sm font-semibold text-slate-800">{e.degree}</p>
                    <p className="mt-0.5 font-mono-label text-[11px] text-slate-400">{e.school}</p>
                    <div className="mt-1 flex items-center gap-3">
                      <span className="font-mono-label text-[11px] font-bold text-blue-600">{e.score}</span>
                      <span className="font-mono-label text-[11px] text-slate-400">{e.year}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 06 / CERTIFICATIONS */}
            <section>
              <SectionLabel num="06" title="Certifications" />
              <div className="space-y-3">
                {CERTS.map((c, i) => (
                  <div key={i} className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
                    <div className="flex items-start gap-3">
                      <Award size={14} className="mt-0.5 flex-shrink-0 text-amber-600" />
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{c.name}</p>
                        <p className="mt-0.5 font-mono-label text-[11px] text-slate-500">
                          {c.issuer} &nbsp;·&nbsp; {c.period}
                        </p>
                        <p className="mt-1.5 text-[12px] leading-relaxed text-slate-600">{c.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 07 / STRENGTHS */}
            <section>
              <SectionLabel num="07" title="Strengths" />
              <div className="flex flex-wrap gap-2">
                {STRENGTHS.map(s => (
                  <span key={s}
                    className="rounded-full border border-green-200 bg-green-50 px-2.5 py-0.5 font-mono-label text-[11px] text-green-700">
                    {s}
                  </span>
                ))}
              </div>
            </section>

            {/* 08 / DETAILS */}
            <section>
              <SectionLabel num="08" title="Details" />
              <div className="space-y-4">
                <div>
                  <p className="mb-2 font-mono-label text-[11px] font-bold uppercase tracking-widest text-slate-400">Languages</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['English', 'Telugu', 'Hindi'].map(l => (
                      <span key={l} className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono-label text-[11px] text-slate-600 shadow-sm">{l}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 font-mono-label text-[11px] font-bold uppercase tracking-widest text-slate-400">Interests</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['Building AI apps', 'Solving DSA', 'Reading tech docs', 'Exploring dev tools'].map(item => (
                      <span key={item} className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono-label text-[11px] text-slate-600 shadow-sm">{item}</span>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* CTA card */}
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
              <p className="mb-1 text-sm font-bold text-slate-800">Got questions?</p>
              <p className="mb-4 font-mono-label text-[11px] text-slate-500">
                Chat with my AI voice bot — ask anything about my skills, projects, or goals.
              </p>
              <Link href={TALK_URL}
                className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700">
                <MicSVG size={13} /> Start Voice Interview
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* ══ Footer ══ */}
      <footer className="mt-16 border-t border-slate-200 bg-white py-6 text-center">
        <p className="font-mono-label text-[11px] text-slate-400">
          Built with Next.js · Powered by Groq &amp; Llama 3.3
        </p>
        <div className="mt-2 flex justify-center gap-4">
          <a href={`mailto:${CONTACT.email}`}
            className="font-mono-label text-[11px] text-slate-400 transition-colors hover:text-slate-700">
            {CONTACT.email}
          </a>
          <a href={CONTACT.github} target="_blank" rel="noreferrer"
            className="font-mono-label text-[11px] text-slate-400 transition-colors hover:text-slate-700">GitHub</a>
          <a href={CONTACT.linkedin} target="_blank" rel="noreferrer"
            className="font-mono-label text-[11px] text-slate-400 transition-colors hover:text-slate-700">LinkedIn</a>
        </div>
      </footer>
    </div>
  );
}

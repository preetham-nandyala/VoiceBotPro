'use client';

import { motion } from 'framer-motion';
import { Zap, Keyboard, BookOpen, User } from 'lucide-react';

const SKILLS = ['Python', 'TypeScript', 'React', 'Node.js', 'LLMs', 'AI Agents', 'MongoDB', 'Tailwind'];

const SHORTCUTS = [
  { key: 'Space', action: 'Toggle mic' },
  { key: 'Esc',   action: 'Stop speaking' },
];

const STEPS = [
  { n: '1', title: 'Click the mic button', sub: 'or press Space' },
  { n: '2', title: 'Ask your question',     sub: 'speak naturally' },
  { n: '3', title: 'Listen to the answer',  sub: 'Preetham replies via voice' },
];

const QUESTION_GROUPS = [
  {
    label: 'About Me',
    icon: '👤',
    items: [
      { label: 'Life story',    q: 'What should we know about your life story?' },
      { label: 'Superpower',    q: "What's your #1 superpower?" },
      { label: 'Growth areas',  q: "What are your top 3 areas you'd like to grow in?" },
      { label: 'Misconception', q: 'What misconception do people have about you?' },
      { label: 'Push limits',   q: 'How do you push your boundaries and limits?' },
    ],
  },
  {
    label: 'For 100x',
    icon: '🚀',
    items: [
      { label: 'Why 100x',   q: 'Why do you want to join 100x.inc?' },
      { label: 'Hire me',    q: 'Why should we hire you?' },
      { label: 'AI agents',  q: "What's your experience with AI agents?" },
    ],
  },
  {
    label: 'Technical',
    icon: '⚙️',
    items: [
      { label: 'Projects',   q: "Tell me about a project you've built." },
      { label: 'Unknown',    q: "How do you handle things you don't know?" },
      { label: 'Learning',   q: 'How do you approach learning a new technology?' },
    ],
  },
];

interface SidebarProps {
  questionCount: number;
  elapsed: string;
  onSelectQuestion: (q: string) => void;
  disabled: boolean;
}

export function Sidebar({ questionCount, elapsed, onSelectQuestion, disabled }: SidebarProps) {
  return (
    <aside
      className="hidden lg:flex w-72 xl:w-80 flex-shrink-0 flex-col overflow-y-auto border-l border-slate-200 bg-white"
      aria-label="Sidebar"
    >
      {/* ── Candidate Profile ── */}
      <section className="border-b border-slate-100 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-lg font-bold text-white shadow-lg shadow-violet-200 flex-shrink-0">
            P
          </div>
          <div className="min-w-0">
            <h2 className="truncate font-semibold text-slate-900">Preetham Nandyala</h2>
            <p className="truncate text-xs text-slate-500">AI Engineer · B.Tech CSE</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {SKILLS.map((s) => (
            <span
              key={s}
              className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-700 ring-1 ring-violet-100"
            >
              {s}
            </span>
          ))}
        </div>
      </section>

      {/* ── Session Stats ── */}
      <section className="border-b border-slate-100 p-5">
        <h3 className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
          <Zap size={11} /> Session
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-violet-50 p-3 text-center ring-1 ring-violet-100">
            <motion.p
              key={questionCount}
              className="text-2xl font-bold text-violet-700"
              initial={{ scale: 1.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 400 }}
            >
              {questionCount}
            </motion.p>
            <p className="mt-0.5 text-[11px] text-violet-500">Questions</p>
          </div>
          <div className="rounded-xl bg-blue-50 p-3 text-center ring-1 ring-blue-100">
            <p className="text-2xl font-bold tabular-nums text-blue-700">{elapsed}</p>
            <p className="mt-0.5 text-[11px] text-blue-500">Elapsed</p>
          </div>
        </div>
      </section>

      {/* ── Question Groups ── */}
      <section className="flex-1 border-b border-slate-100 p-5">
        <h3 className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
          <BookOpen size={11} /> Suggested Questions
        </h3>
        <div className="space-y-4">
          {QUESTION_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <span>{group.icon}</span> {group.label}
              </p>
              <div className="space-y-1">
                {group.items.map(({ label, q }) => (
                  <button
                    key={q}
                    onClick={() => onSelectQuestion(q)}
                    disabled={disabled}
                    className="w-full rounded-lg px-3 py-2 text-left text-xs text-slate-600 transition-all hover:bg-violet-50 hover:text-violet-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── How to Use ── */}
      <section className="border-b border-slate-100 p-5">
        <h3 className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
          <User size={11} /> How to Use
        </h3>
        <ol className="space-y-3">
          {STEPS.map(({ n, title, sub }) => (
            <li key={n} className="flex items-start gap-2.5">
              <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-blue-600 text-[10px] font-bold text-white">
                {n}
              </span>
              <div>
                <p className="text-xs font-medium text-slate-700">{title}</p>
                <p className="text-[11px] text-slate-400">{sub}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Keyboard Shortcuts ── */}
      <section className="border-b border-slate-100 p-5">
        <h3 className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
          <Keyboard size={11} /> Shortcuts
        </h3>
        <div className="space-y-2">
          {SHORTCUTS.map(({ key, action }) => (
            <div key={key} className="flex items-center justify-between">
              <span className="text-xs text-slate-500">{action}</span>
              <kbd className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-600 shadow-[0_1px_0_#e2e8f0]">
                {key}
              </kbd>
            </div>
          ))}
        </div>
      </section>

      {/* ── Powered By ── */}
      <section className="p-5">
        <div className="rounded-2xl bg-gradient-to-br from-violet-50 via-purple-50 to-blue-50 p-4 text-center ring-1 ring-violet-100">
          <p className="text-[11px] font-medium uppercase tracking-widest text-slate-400">Powered by</p>
          <p className="mt-1 text-sm font-bold text-violet-700">Groq × Llama 3.3 70B</p>
          <p className="mt-0.5 text-[11px] text-slate-500">Ultra-fast inference · Free tier</p>
          <div className="mt-2 flex items-center justify-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="text-[11px] font-medium text-emerald-600">Online</span>
          </div>
        </div>
      </section>
    </aside>
  );
}

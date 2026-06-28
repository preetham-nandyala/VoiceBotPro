import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  weight: ['400', '500', '700'],
});

export const metadata: Metadata = {
  title: 'Preetham Nandyala — AI Voice Bot & Portfolio',
  description:
    'Meet Preetham Nandyala — Full Stack Developer & AI Engineer. Explore his portfolio or interview him live via AI-powered voice bot.',
  keywords: ['AI interview', 'voice bot', 'Preetham Nandyala', '100x.inc', 'AI engineer', 'full stack developer'],
  authors: [{ name: 'Preetham Nandyala', url: 'mailto:nandyala.preetham755@gmail.com' }],
  openGraph: {
    title: 'Preetham Nandyala — AI Voice Bot & Portfolio',
    description: 'Interview Preetham live — ask anything, get instant voice responses.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${mono.variable}`}>
      <body className={jakarta.className}>{children}</body>
    </html>
  );
}

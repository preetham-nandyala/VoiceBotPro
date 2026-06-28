'use client';

import { useState, useCallback, useRef } from 'react';

const PREFERRED_VOICES = [
  'Microsoft Brian Online (Natural) - English (United States)',
  'Microsoft Andrew Online (Natural) - English (United States)',
  'Microsoft Andrew - English (United States)',
  'Google UK English Male',
  'Microsoft David - English (United States)',
];

function pickVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    PREFERRED_VOICES.map(n => voices.find(v => v.name === n)).find(Boolean) ??
    voices.find(v => v.lang.startsWith('en') && !v.name.toLowerCase().includes('female')) ??
    voices[0] ?? null
  );
}

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stop = useCallback(() => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = ''; audioRef.current = null; }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  const speak = useCallback((text: string) => {
    stop();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    setIsSpeaking(true);
    const utt  = new SpeechSynthesisUtterance(text);
    const voice = pickVoice();
    if (voice) utt.voice = voice;
    utt.rate  = 1.15;
    utt.pitch = 0.97;
    utt.onend   = () => setIsSpeaking(false);
    utt.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utt);
  }, [stop]);

  const speakFromUrl = useCallback((url: string) => {
    stop();
    setIsSpeaking(true);
    const audio = new Audio(url);
    audioRef.current = audio;
    const done = () => { setIsSpeaking(false); audioRef.current = null; };
    audio.onended = done;
    audio.onerror = done;
    audio.play().catch(done);
  }, [stop]);

  return { isSpeaking, speak, speakFromUrl, stop };
}

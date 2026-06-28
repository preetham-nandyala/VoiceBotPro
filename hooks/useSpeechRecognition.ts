'use client';

import { useState, useCallback, useRef, useEffect } from 'react';

/* ── Web Speech API type declarations ── */
interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly [index: number]: { readonly transcript: string };
}
interface SpeechRecognitionResultList {
  readonly length: number;
  readonly [index: number]: SpeechRecognitionResult;
}
interface SpeechRecognitionEvent extends Event {
  readonly results: SpeechRecognitionResultList;
}
interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
}
interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onstart: (() => void) | null;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}
declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

/* ── Hook ── */
interface UseSpeechRecognitionReturn {
  isListening: boolean;
  isSupported: boolean;
  error: string | null;
  liveTranscript: string;
  startListening: () => void;
  stopListening: () => void;
}

export function useSpeechRecognition(
  onResult: (transcript: string) => void
): UseSpeechRecognitionReturn {
  const [isListening, setIsListening]       = useState(false);
  const [error, setError]                   = useState<string | null>(null);
  const [liveTranscript, setLiveTranscript] = useState('');

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const onResultRef    = useRef(onResult);
  onResultRef.current  = onResult;

  const [isSupported, setIsSupported] = useState(false);
  useEffect(() => {
    setIsSupported('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
  }, []);

  const startListening = useCallback(() => {
    if (!isSupported) {
      setError('Speech recognition requires Chrome or Edge.');
      return;
    }
    if (isListening) return;

    const API = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!API) return;

    const rec = new API();
    rec.lang             = 'en-US';
    rec.interimResults   = true;   // show live transcript as user speaks
    rec.maxAlternatives  = 1;
    rec.continuous       = false;

    rec.onstart = () => {
      setIsListening(true);
      setError(null);
      setLiveTranscript('');
    };

    rec.onresult = (e: SpeechRecognitionEvent) => {
      const last = e.results[e.results.length - 1];
      const text = last[0].transcript;
      if (last.isFinal) {
        setLiveTranscript('');
        if (text.trim()) onResultRef.current(text.trim());
      } else {
        setLiveTranscript(text);
      }
    };

    rec.onerror = (e: SpeechRecognitionErrorEvent) => {
      setIsListening(false);
      setLiveTranscript('');
      if (e.error === 'not-allowed') {
        setError('Microphone blocked. Allow access in your browser settings.');
      } else if (e.error === 'no-speech') {
        setError('No speech detected — please try again.');
        setTimeout(() => setError(null), 3000);
      } else if (e.error !== 'aborted') {
        setError(`Microphone error: ${e.error}`);
      }
    };

    rec.onend = () => {
      setIsListening(false);
      setLiveTranscript('');
      recognitionRef.current = null;
    };

    recognitionRef.current = rec;
    try {
      rec.start();
    } catch {
      setError('Could not start microphone. Please try again.');
      setIsListening(false);
    }
  }, [isSupported, isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* already stopped */ }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setLiveTranscript('');
  }, []);

  return { isListening, isSupported, error, liveTranscript, startListening, stopListening };
}

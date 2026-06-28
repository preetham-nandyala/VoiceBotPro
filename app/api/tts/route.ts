import { NextRequest, NextResponse } from 'next/server';

/* ── Groq Orpheus — free, natural male voice ── */
async function groqTTS(text: string): Promise<ArrayBuffer> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY not configured');

  const res = await fetch('https://api.groq.com/openai/v1/audio/speech', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'canopylabs/orpheus-v1-english',
      input: text.slice(0, 4096),
      voice: 'daniel',
      response_format: 'wav',
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq TTS HTTP ${res.status}: ${err}`);
  }

  console.log('TTS: Groq Orpheus ✓');
  return res.arrayBuffer();
}

/* ── ElevenLabs — only used when ELEVENLABS_API_KEY is set (paid plan) ── */
async function elevenLabsTTS(text: string): Promise<ArrayBuffer> {
  const apiKey  = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!apiKey || !voiceId) throw new Error('ElevenLabs not configured');

  const models = ['eleven_turbo_v2_5', 'eleven_multilingual_v2', 'eleven_turbo_v2'];

  for (const model_id of models) {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text: text.slice(0, 5000),
        model_id,
        voice_settings: { stability: 0.45, similarity_boost: 0.80, style: 0.35, use_speaker_boost: true },
      }),
    });

    if (res.ok) {
      console.log(`TTS: ElevenLabs ✓ (${model_id})`);
      return res.arrayBuffer();
    }

    const body = await res.text();
    console.warn(`ElevenLabs ${model_id} → HTTP ${res.status}: ${body}`);
    if (res.status === 402 || res.status === 401) throw new Error(`ElevenLabs HTTP ${res.status}`);
  }

  throw new Error('ElevenLabs: all models failed');
}

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();
    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const hasElevenLabs = !!(process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_VOICE_ID);
    let audioData: ArrayBuffer;
    let contentType: string;

    if (hasElevenLabs) {
      /* ElevenLabs first (paid), Groq fallback */
      try {
        audioData    = await elevenLabsTTS(text);
        contentType  = 'audio/mpeg';
      } catch (e1) {
        console.warn('ElevenLabs failed, using Groq:', (e1 as Error).message);
        audioData   = await groqTTS(text);
        contentType = 'audio/wav';
      }
    } else {
      /* Groq only */
      audioData   = await groqTTS(text);
      contentType = 'audio/wav';
    }

    return new NextResponse(audioData, {
      headers: { 'Content-Type': contentType, 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    console.error('TTS route error:', err);
    return NextResponse.json({ error: 'TTS generation failed' }, { status: 503 });
  }
}

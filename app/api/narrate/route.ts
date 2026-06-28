import Groq from 'groq-sdk';
import { NextRequest, NextResponse } from 'next/server';

const NARRATE_PROMPT = `You are Preetham Nandyala. When asked to narrate your profile, give a warm, engaging first-person walkthrough — as if speaking aloud to someone who just opened your portfolio. Be conversational, not robotic. No bullet points, just flowing sentences.

Keep the total response to 5-7 sentences covering: who you are, what you build (mention SmartChat AI, StayEasy, or ProConnect), your AI and GenAI skills, and what opportunity you are looking for (AI Engineering at 100x.inc). End with an invitation to ask questions.`;

export async function POST(req: NextRequest) {
  try {
    await req.json().catch(() => ({}));

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: 'Service not configured' }, { status: 500 });
    }

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: NARRATE_PROMPT },
        { role: 'user',   content: 'Please narrate your complete profile for a potential employer — introduce yourself, highlight your best work, and close with what you\'re looking for. First person, conversational tone.' },
      ],
      max_tokens: 500,
      temperature: 0.7,
      stream: true,
    });

    const encoder = new TextEncoder();
    const stream  = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of completion) {
            const token = chunk.choices[0]?.delta?.content ?? '';
            if (token) controller.enqueue(encoder.encode(token));
          }
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
      },
    });
  } catch (err) {
    console.error('Narrate API error:', err);
    return NextResponse.json({ error: 'Failed to generate narration' }, { status: 500 });
  }
}

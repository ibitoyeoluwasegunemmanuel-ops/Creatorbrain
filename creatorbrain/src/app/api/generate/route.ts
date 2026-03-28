import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export const runtime = 'edge';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  const { prompt, template } = await req.json();

  // Legacy support: plain-text generation (old Video Creator)
  if (!template) {
    try {
      const msg = await client.messages.create({
        model: 'claude-opus-4-5',
        max_tokens: 3000,
        messages: [{ role: 'user', content: prompt }],
      });
      const text = (msg.content[0] as any).text ?? '';
      return NextResponse.json({ text });
    } catch (err: any) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
  }

  const systemPrompt = `You are CreatorBrain — a world-class viral content scriptwriter.

You specialize in faceless video content for social media.

Content type: ${template.contentType}
Character style: ${template.characterStyle}
Video style: ${template.videoStyle}
Voice style: ${template.voiceStyle}
Target length: ${template.length}

ALWAYS respond with valid JSON only — no markdown, no explanation, just JSON.

JSON structure:
{
  "title": "video title",
  "hook": "first 3 seconds — must be shocking or compelling",
  "script": "full narration script as one block",
  "scenes": [
    {
      "id": 1,
      "title": "scene title",
      "duration": "5s",
      "narration": "what is spoken",
      "visual": "detailed image generation prompt — photorealistic, cinematic",
      "mood": "emotional tone of scene"
    }
  ],
  "hashtags": ["#tag1", "#tag2"],
  "caption": "social media caption",
  "hookScore": 85,
  "viralScore": 78
}`;

  try {
    const msg = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 3000,
      system: systemPrompt,
      messages: [{ role: 'user', content: `Create a viral faceless video about: "${prompt}"\n\nRespond with JSON only.` }],
    });

    const text = (msg.content[0] as any).text ?? '';
    const cleaned = text.replace(/```json|```/g, '').trim();
    const data = JSON.parse(cleaned);

    // 📝 Log activity & store content
    const { data: { user } } = await supabaseAdmin.auth.getUser(req.headers.get('Authorization')?.split(' ')[1] || '');
    if (user) {
      await Promise.all([
        supabaseAdmin.from('activity_log').insert({ 
          user_id: user.id, 
          action: 'video_generated', 
          details: { title: data.title, type: template.contentType } 
        }),
        supabaseAdmin.from('content').insert({
          user_id: user.id,
          type: 'video',
          title: data.title,
          data: data, // Store the full JSON
          status: 'live'
        })
      ]);
    }

    return NextResponse.json({ success: true, data });

  } catch (err: any) {
    console.error('Generate error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

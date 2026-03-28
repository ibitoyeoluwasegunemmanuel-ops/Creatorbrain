import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';
export const runtime = 'edge';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { prompt, style, ratio } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const fullPrompt = `Style: ${style}. Aspect Ratio: ${ratio}. Description: ${prompt}`;
    console.log('>>> Generating image with DALL-E 3:', fullPrompt);

    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: fullPrompt,
      n: 1,
      size: ratio === '9:16' ? "1024x1792" : ratio === '16:9' ? "1792x1024" : "1024x1024",
      quality: "standard",
    });

    const imageUrl = response.data[0].url;

    // 📝 Log activity & store content
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
    const authHeader = req.headers.get('Authorization');
    if (authHeader) {
      const { data: { user } } = await supabaseAdmin.auth.getUser(authHeader.split(' ')[1]);
      if (user) {
        await Promise.all([
          supabaseAdmin.from('activity_log').insert({ 
            user_id: user.id, 
            action: 'image_generated', 
            details: { prompt, style } 
          }),
          supabaseAdmin.from('content').insert({
            user_id: user.id,
            type: 'image',
            title: prompt.slice(0, 50),
            url: imageUrl,
            status: 'live'
          })
        ]);
      }
    }

    return NextResponse.json({ success: true, url: imageUrl });

  } catch (err: any) {
    console.error('Image generation error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

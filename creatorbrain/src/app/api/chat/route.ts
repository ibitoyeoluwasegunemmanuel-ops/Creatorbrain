import { anthropic } from '@ai-sdk/anthropic';
import { streamText } from 'ai';
import { NextRequest } from 'next/server';
import { getSystemPrompt } from '@/lib/prompts';

// Allow streaming responses up to 60 seconds
export const runtime = 'edge';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { messages, mode, userContext } = await req.json();

    // Validate mode
    const validModes = ['chat', 'creator', 'builder'];
    const activeMode = validModes.includes(mode) ? mode : 'chat';

    // Build the dynamic system prompt with user context injected
    const systemPrompt = getSystemPrompt(activeMode, userContext);

    // Limit to last 20 messages to control token usage
    const recentMessages = messages.slice(-20);

    // Stream from Claude
    const result = await streamText({
      model: anthropic(process.env.AI_MODEL || 'claude-sonnet-4-20250514'),
      system: systemPrompt,
      messages: recentMessages,
      maxTokens: Number(process.env.AI_MAX_TOKENS) || 4000,
      temperature: getModeTemperature(activeMode),
      abortSignal: req.signal,
    });

    return result.toDataStreamResponse();

  } catch (error: any) {
    if (error.status === 401) {
      return new Response('Invalid API key', { status: 401 });
    }
    if (error.status === 429) {
      return new Response('Rate limit hit — try again in a moment', { status: 429 });
    }
    console.error('[AI Chat Error]', error);
    return new Response('AI service error', { status: 500 });
  }
}

// Temperature controls creativity vs consistency per mode
function getModeTemperature(mode: string): number {
  const temps: Record<string, number> = {
    chat:    0.7,  // Balanced — conversational
    creator: 0.9,  // High creativity — viral scripts
    builder: 0.4,  // More deterministic — technical advice
  };
  return temps[mode] ?? 0.7;
}

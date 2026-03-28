import { NextRequest, NextResponse } from 'next/server';
import { anthropic } from '@ai-sdk/anthropic';
import { generateText } from 'ai';

// POST /api/memory — Takes a long conversation and compresses it into a context summary
export async function POST(req: NextRequest) {
  try {
    const { messages, existingSummary } = await req.json();

    const conversationText = messages
      .map((m: any) => `${m.role.toUpperCase()}: ${m.content}`)
      .join('\n');

    const { text } = await generateText({
      model: anthropic('claude-haiku-4-5-20251001'), // Fast model for summaries
      prompt: `
You are summarizing a conversation for an AI assistant's long-term memory.
${existingSummary ? `Previous summary: ${existingSummary}\n\n` : ''}
New conversation to integrate:
${conversationText}

Create a concise memory summary (max 300 words) covering:
1. User's stated niche, goals, and preferences
2. Key topics discussed
3. Decisions or plans made
4. Important context for future conversations

Output ONLY the summary, no preamble.`,
      maxTokens: 400,
    });

    return NextResponse.json({ summary: text });
  } catch (error) {
    console.error('[Memory API Error]', error);
    return NextResponse.json({ error: 'Memory summarization failed' }, { status: 500 });
  }
}

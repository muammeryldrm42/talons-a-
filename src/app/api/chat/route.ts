import { streamChatResponse, type ApiKeys } from '@/lib/ai';
import { getAllTools } from '@/lib/skills';
import { type CoreMessage } from 'ai';

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { messages, model, systemPrompt, apiKeys } = body as {
      messages: CoreMessage[];
      model?: string;
      systemPrompt?: string;
      apiKeys?: ApiKeys;
    };

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return Response.json({ error: 'Messages are required' }, { status: 400 });
    }

    // Keys come from the client (localStorage) or fall back to env vars
    const keys: ApiKeys = {
      openai: apiKeys?.openai || process.env.OPENAI_API_KEY || '',
      anthropic: apiKeys?.anthropic || process.env.ANTHROPIC_API_KEY || '',
      google: apiKeys?.google || process.env.GOOGLE_AI_API_KEY || '',
    };

    // Check if the selected model's provider has a key
    const provider = (model || 'openai/gpt-4o').split('/')[0] as keyof ApiKeys;
    if (!keys[provider]) {
      return Response.json(
        { error: `No API key found for ${provider}. Go to Settings and add your ${provider} API key.` },
        { status: 401 }
      );
    }

    const tools = getAllTools();

    const result = await streamChatResponse({
      messages,
      model,
      systemPrompt,
      apiKeys: keys,
      tools,
    });

    return result.toDataStreamResponse();
  } catch (error: any) {
    console.error('[Chat API] Error:', error);

    const message = error?.message || 'Internal server error';

    // Friendly error messages
    if (message.includes('API key') || message.includes('401') || message.includes('Unauthorized')) {
      return Response.json(
        { error: 'Invalid API key. Check your key in Settings and try again.' },
        { status: 401 }
      );
    }

    if (message.includes('429') || message.includes('rate limit')) {
      return Response.json(
        { error: 'Rate limited. Wait a moment and try again.' },
        { status: 429 }
      );
    }

    if (message.includes('insufficient_quota') || message.includes('billing')) {
      return Response.json(
        { error: 'API quota exceeded. Check your billing at the provider dashboard.' },
        { status: 402 }
      );
    }

    return Response.json({ error: message }, { status: 500 });
  }
}

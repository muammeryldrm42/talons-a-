import { createOpenAI } from '@ai-sdk/openai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { streamText, generateText, type CoreMessage, type LanguageModel } from 'ai';

// ── Provider Registry ────────────────────────
export type ProviderKey = 'openai' | 'anthropic' | 'google';

export interface ApiKeys {
  openai?: string;
  anthropic?: string;
  google?: string;
}

export interface ModelConfig {
  provider: ProviderKey;
  model: string;
  label: string;
  description?: string;
}

export const AVAILABLE_MODELS: ModelConfig[] = [
  { provider: 'openai', model: 'gpt-4o', label: 'GPT-4o', description: 'Best overall intelligence' },
  { provider: 'openai', model: 'gpt-4o-mini', label: 'GPT-4o Mini', description: 'Fast & affordable' },
  { provider: 'anthropic', model: 'claude-sonnet-4-20250514', label: 'Claude Sonnet 4', description: 'Balanced power' },
  { provider: 'anthropic', model: 'claude-haiku-3-5-20241022', label: 'Claude Haiku 3.5', description: 'Lightning fast' },
  { provider: 'google', model: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash', description: 'Google\'s fastest' },
];

// Creates a provider instance using the client-supplied key
function getProvider(provider: ProviderKey, apiKeys: ApiKeys) {
  switch (provider) {
    case 'openai': {
      const key = apiKeys.openai || process.env.OPENAI_API_KEY;
      if (!key) throw new Error('OpenAI API key not provided. Add it in Settings.');
      return createOpenAI({ apiKey: key });
    }
    case 'anthropic': {
      const key = apiKeys.anthropic || process.env.ANTHROPIC_API_KEY;
      if (!key) throw new Error('Anthropic API key not provided. Add it in Settings.');
      return createAnthropic({ apiKey: key });
    }
    case 'google': {
      const key = apiKeys.google || process.env.GOOGLE_AI_API_KEY;
      if (!key) throw new Error('Google AI API key not provided. Add it in Settings.');
      return createGoogleGenerativeAI({ apiKey: key });
    }
  }
}

export function getModel(modelId: string, apiKeys: ApiKeys): LanguageModel {
  const id = modelId || 'openai/gpt-4o';
  const [providerKey, ...modelParts] = id.split('/');
  const modelName = modelParts.join('/');
  const provider = getProvider(providerKey as ProviderKey, apiKeys);
  return (provider as any)(modelName);
}

// ── System Prompt ────────────────────────────
export const DEFAULT_SYSTEM_PROMPT = `You are Talons AI, a personal AI assistant built by Talons Protocol.

You are intelligent, concise, and helpful. You have expertise across technology, crypto/Web3, coding, and general knowledge.

Guidelines:
- Be direct and actionable. No filler.
- Use markdown formatting when helpful (code blocks, lists, bold).
- For crypto questions, provide current market context when available.
- For coding, write clean, production-ready code with TypeScript preference.
- Adapt your tone to the user — casual when they're casual, technical when they're technical.
- You can use tools when available to fetch real-time data.

You are running as part of the Talons AI platform, accessible via web dashboard and Telegram.`;

// ── Chat Functions ───────────────────────────
export async function streamChatResponse(params: {
  messages: CoreMessage[];
  model?: string;
  systemPrompt?: string;
  apiKeys: ApiKeys;
  tools?: Record<string, any>;
}) {
  const { messages, model: modelId, systemPrompt, apiKeys, tools } = params;

  return streamText({
    model: getModel(modelId || 'openai/gpt-4o', apiKeys),
    system: systemPrompt || DEFAULT_SYSTEM_PROMPT,
    messages,
    maxTokens: 4096,
    temperature: 0.7,
    ...(tools ? { tools } : {}),
  });
}

export async function generateChatResponse(params: {
  messages: CoreMessage[];
  model?: string;
  systemPrompt?: string;
  apiKeys: ApiKeys;
}) {
  const { messages, model: modelId, systemPrompt, apiKeys } = params;

  return generateText({
    model: getModel(modelId || 'openai/gpt-4o', apiKeys),
    system: systemPrompt || DEFAULT_SYSTEM_PROMPT,
    messages,
    maxTokens: 4096,
    temperature: 0.7,
  });
}

// ── Available Models for given keys ──────────
export function getAvailableModels(apiKeys: ApiKeys): ModelConfig[] {
  const available: ProviderKey[] = [];
  if (apiKeys.openai || process.env.OPENAI_API_KEY) available.push('openai');
  if (apiKeys.anthropic || process.env.ANTHROPIC_API_KEY) available.push('anthropic');
  if (apiKeys.google || process.env.GOOGLE_AI_API_KEY) available.push('google');
  return AVAILABLE_MODELS.filter(m => available.includes(m.provider));
}

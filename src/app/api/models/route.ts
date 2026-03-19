import { getAvailableModels, AVAILABLE_MODELS, type ApiKeys } from '@/lib/ai';

export async function POST(req: Request) {
  try {
    const { apiKeys } = (await req.json()) as { apiKeys?: ApiKeys };
    const models = getAvailableModels(apiKeys || {});
    return Response.json({ models });
  } catch {
    return Response.json({ models: AVAILABLE_MODELS });
  }
}

// GET fallback returns all models (for reference)
export async function GET() {
  return Response.json({ models: AVAILABLE_MODELS });
}

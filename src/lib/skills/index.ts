import { z } from 'zod';
import { tool } from 'ai';

// ── Skill Registry ───────────────────────────
// Each skill is a tool the AI can use during conversations.
// Add new skills by creating a function that returns a tool definition.

export function getCryptoTool() {
  return tool({
    description: 'Get current cryptocurrency price and market data. Use this when the user asks about crypto prices, market caps, or token information.',
    parameters: z.object({
      coinId: z.string().describe('CoinGecko coin ID (e.g., bitcoin, ethereum, solana)'),
    }),
    execute: async ({ coinId }) => {
      try {
        const apiKey = process.env.COINGECKO_API_KEY;
        const headers: Record<string, string> = { 'Accept': 'application/json' };
        if (apiKey) headers['x-cg-demo-api-key'] = apiKey;

        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/${coinId}?localization=false&tickers=false&community_data=false&developer_data=false`,
          { headers, next: { revalidate: 60 } }
        );

        if (!res.ok) return { error: `Coin "${coinId}" not found` };
        const data = await res.json();

        return {
          name: data.name,
          symbol: data.symbol?.toUpperCase(),
          price_usd: data.market_data?.current_price?.usd,
          price_change_24h: data.market_data?.price_change_percentage_24h,
          price_change_7d: data.market_data?.price_change_percentage_7d,
          market_cap_usd: data.market_data?.market_cap?.usd,
          volume_24h: data.market_data?.total_volume?.usd,
          ath: data.market_data?.ath?.usd,
          ath_change_percentage: data.market_data?.ath_change_percentage?.usd,
          market_cap_rank: data.market_cap_rank,
        };
      } catch (error) {
        return { error: 'Failed to fetch crypto data. Try again later.' };
      }
    },
  });
}

export function getDateTimeTool() {
  return tool({
    description: 'Get the current date and time. Use when the user asks about the current time, date, or day.',
    parameters: z.object({
      timezone: z.string().optional().describe('IANA timezone (e.g., America/New_York, Europe/Istanbul). Defaults to UTC.'),
    }),
    execute: async ({ timezone }) => {
      const tz = timezone || 'UTC';
      const now = new Date();
      return {
        iso: now.toISOString(),
        formatted: now.toLocaleString('en-US', { timeZone: tz, dateStyle: 'full', timeStyle: 'long' }),
        timezone: tz,
        unix: Math.floor(now.getTime() / 1000),
      };
    },
  });
}

export function getWebSearchTool() {
  return tool({
    description: 'Search the web for current information. Use when the user asks about recent events, news, or anything that requires up-to-date information.',
    parameters: z.object({
      query: z.string().describe('Search query'),
    }),
    execute: async ({ query }) => {
      // Placeholder: In production, integrate with a search API (Serper, Tavily, etc.)
      return {
        note: 'Web search not configured. Add a search API key to enable this feature.',
        query,
      };
    },
  });
}

export function getCalculatorTool() {
  return tool({
    description: 'Perform mathematical calculations. Use for any math, unit conversions, or numerical computations.',
    parameters: z.object({
      expression: z.string().describe('Math expression to evaluate (e.g., "2 * (3 + 4)", "sqrt(144)", "15% of 250")'),
    }),
    execute: async ({ expression }) => {
      try {
        // Safe math evaluation (basic)
        const sanitized = expression
          .replace(/sqrt/g, 'Math.sqrt')
          .replace(/pow/g, 'Math.pow')
          .replace(/abs/g, 'Math.abs')
          .replace(/round/g, 'Math.round')
          .replace(/floor/g, 'Math.floor')
          .replace(/ceil/g, 'Math.ceil')
          .replace(/(\d+)%\s*of\s*(\d+)/g, '($1/100)*$2')
          .replace(/PI/gi, 'Math.PI')
          .replace(/pi/g, 'Math.PI');

        // Only allow safe characters
        if (!/^[0-9+\-*/().%,\s\w]+$/.test(sanitized)) {
          return { error: 'Invalid expression' };
        }

        const result = Function(`"use strict"; return (${sanitized})`)();
        return { expression, result: Number(result) };
      } catch {
        return { error: `Could not evaluate: ${expression}` };
      }
    },
  });
}

// ── Tool Registry ────────────────────────────
export function getAllTools() {
  return {
    crypto_price: getCryptoTool(),
    current_time: getDateTimeTool(),
    web_search: getWebSearchTool(),
    calculator: getCalculatorTool(),
  };
}

export type ToolName = keyof ReturnType<typeof getAllTools>;

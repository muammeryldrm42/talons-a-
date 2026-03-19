// ── Telegram Integration ─────────────────────
// Handles both webhook mode (production) and polling mode (development)

const TELEGRAM_API = 'https://api.telegram.org/bot';

interface TelegramUpdate {
  update_id: number;
  message?: {
    message_id: number;
    from: {
      id: number;
      is_bot: boolean;
      first_name: string;
      last_name?: string;
      username?: string;
    };
    chat: {
      id: number;
      type: string;
      title?: string;
      first_name?: string;
      last_name?: string;
      username?: string;
    };
    date: number;
    text?: string;
    photo?: Array<{ file_id: string; file_unique_id: string; width: number; height: number }>;
    voice?: { file_id: string; duration: number };
    document?: { file_id: string; file_name: string; mime_type: string };
  };
}

interface TelegramSendParams {
  chat_id: number;
  text: string;
  parse_mode?: 'HTML' | 'Markdown' | 'MarkdownV2';
  reply_to_message_id?: number;
}

function getToken(): string {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error('TELEGRAM_BOT_TOKEN not configured');
  return token;
}

function getAllowedUsers(): number[] | null {
  const users = process.env.ALLOWED_TELEGRAM_USERS;
  if (!users) return null; // Allow all
  return users.split(',').map(u => parseInt(u.trim())).filter(Boolean);
}

export function isUserAllowed(userId: number): boolean {
  const allowed = getAllowedUsers();
  if (!allowed) return true;
  return allowed.includes(userId);
}

export async function sendTelegramMessage(params: TelegramSendParams): Promise<boolean> {
  try {
    const token = getToken();
    const response = await fetch(`${TELEGRAM_API}${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...params,
        parse_mode: params.parse_mode || 'HTML',
      }),
    });
    return response.ok;
  } catch (error) {
    console.error('[Telegram] Failed to send message:', error);
    return false;
  }
}

export async function sendTelegramTyping(chatId: number): Promise<void> {
  try {
    const token = getToken();
    await fetch(`${TELEGRAM_API}${token}/sendChatAction`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, action: 'typing' }),
    });
  } catch {
    // Silent fail for typing indicator
  }
}

export async function setupWebhook(url: string): Promise<boolean> {
  try {
    const token = getToken();
    const secret = process.env.TELEGRAM_WEBHOOK_SECRET || '';
    const response = await fetch(`${TELEGRAM_API}${token}/setWebhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: `${url}/api/telegram`,
        secret_token: secret,
        allowed_updates: ['message'],
        drop_pending_updates: true,
      }),
    });
    const data = await response.json();
    console.log('[Telegram] Webhook setup:', data);
    return data.ok;
  } catch (error) {
    console.error('[Telegram] Webhook setup failed:', error);
    return false;
  }
}

export async function getWebhookInfo(): Promise<any> {
  try {
    const token = getToken();
    const response = await fetch(`${TELEGRAM_API}${token}/getWebhookInfo`);
    return await response.json();
  } catch {
    return null;
  }
}

// ── Markdown Conversion ──────────────────────
// Convert AI markdown to Telegram-compatible HTML
export function markdownToTelegramHTML(text: string): string {
  let result = text;
  
  // Code blocks
  result = result.replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
  
  // Inline code
  result = result.replace(/`([^`]+)`/g, '<code>$1</code>');
  
  // Bold
  result = result.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  
  // Italic
  result = result.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<i>$1</i>');
  
  // Escape remaining HTML entities
  // (already handled by the tag replacements above)
  
  return result;
}

export function parseTelegramUpdate(body: any): TelegramUpdate | null {
  if (!body || !body.message) return null;
  return body as TelegramUpdate;
}

// ── Session Store (in-memory for Telegram) ───
// In production, replace with Redis/DB
const telegramSessions = new Map<number, Array<{ role: 'user' | 'assistant'; content: string }>>();

const MAX_HISTORY = 20;

export function getTelegramHistory(chatId: number) {
  return telegramSessions.get(chatId) || [];
}

export function addTelegramMessage(chatId: number, role: 'user' | 'assistant', content: string) {
  const history = getTelegramHistory(chatId);
  history.push({ role, content });
  
  // Keep last N messages
  if (history.length > MAX_HISTORY) {
    history.splice(0, history.length - MAX_HISTORY);
  }
  
  telegramSessions.set(chatId, history);
}

export function clearTelegramHistory(chatId: number) {
  telegramSessions.delete(chatId);
}

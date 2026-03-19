import { generateChatResponse } from '@/lib/ai';
import {
  parseTelegramUpdate,
  sendTelegramMessage,
  sendTelegramTyping,
  isUserAllowed,
  getTelegramHistory,
  addTelegramMessage,
  clearTelegramHistory,
  markdownToTelegramHTML,
} from '@/lib/telegram';

export async function POST(req: Request) {
  try {
    // Verify webhook secret
    const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
    if (secret) {
      const headerSecret = req.headers.get('x-telegram-bot-api-secret-token');
      if (headerSecret !== secret) {
        return Response.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    const body = await req.json();
    const update = parseTelegramUpdate(body);

    if (!update?.message?.text) {
      return Response.json({ ok: true });
    }

    const { message } = update;
    const chatId = message.chat.id;
    const userId = message.from.id;
    const text = message.text.trim();
    const username = message.from.username || message.from.first_name;

    // Auth check
    if (!isUserAllowed(userId)) {
      await sendTelegramMessage({
        chat_id: chatId,
        text: '🔒 <b>Access Denied</b>\n\nYou are not authorized to use this bot. Contact the owner to get access.',
      });
      return Response.json({ ok: true });
    }

    // Handle commands
    if (text.startsWith('/')) {
      const command = text.split(' ')[0].toLowerCase();
      
      switch (command) {
        case '/start':
          await sendTelegramMessage({
            chat_id: chatId,
            text: `🦅 <b>Welcome to Talons AI</b>\n\nHey ${username}! I'm your personal AI assistant powered by Talons Protocol.\n\n<b>Commands:</b>\n/new — Start a fresh conversation\n/model — Show current model\n/help — Show this message\n\nJust send me a message to get started!`,
          });
          return Response.json({ ok: true });

        case '/new':
        case '/reset':
          clearTelegramHistory(chatId);
          await sendTelegramMessage({
            chat_id: chatId,
            text: '🔄 Conversation cleared. Fresh start!',
          });
          return Response.json({ ok: true });

        case '/model':
          const model = process.env.DEFAULT_MODEL || 'openai/gpt-4o';
          await sendTelegramMessage({
            chat_id: chatId,
            text: `🤖 Current model: <code>${model}</code>`,
          });
          return Response.json({ ok: true });

        case '/help':
          await sendTelegramMessage({
            chat_id: chatId,
            text: '🦅 <b>Talons AI Commands</b>\n\n/new — Clear conversation\n/model — Show current model\n/help — This message\n\nJust type anything to chat!',
          });
          return Response.json({ ok: true });
      }
    }

    // Send typing indicator
    await sendTelegramTyping(chatId);

    // Build conversation history
    const history = getTelegramHistory(chatId);
    addTelegramMessage(chatId, 'user', text);

    const messages = [
      ...history.map(h => ({ role: h.role as 'user' | 'assistant', content: h.content })),
      { role: 'user' as const, content: text },
    ];

    // Generate response
    const result = await generateChatResponse({ messages });
    const responseText = result.text;

    // Store response
    addTelegramMessage(chatId, 'assistant', responseText);

    // Send response (split if too long)
    const htmlResponse = markdownToTelegramHTML(responseText);
    
    if (htmlResponse.length <= 4096) {
      await sendTelegramMessage({
        chat_id: chatId,
        text: htmlResponse,
      });
    } else {
      // Split into chunks
      const chunks = splitMessage(htmlResponse, 4096);
      for (const chunk of chunks) {
        await sendTelegramMessage({ chat_id: chatId, text: chunk });
      }
    }

    return Response.json({ ok: true });
  } catch (error: any) {
    console.error('[Telegram] Webhook error:', error);
    return Response.json({ ok: true }); // Always return 200 to Telegram
  }
}

// Health check for webhook verification
export async function GET() {
  return Response.json({
    status: 'ok',
    service: 'talons-ai-telegram',
    timestamp: new Date().toISOString(),
  });
}

function splitMessage(text: string, maxLength: number): string[] {
  const chunks: string[] = [];
  let remaining = text;
  
  while (remaining.length > 0) {
    if (remaining.length <= maxLength) {
      chunks.push(remaining);
      break;
    }
    
    // Find a good split point
    let splitAt = remaining.lastIndexOf('\n', maxLength);
    if (splitAt < maxLength * 0.5) {
      splitAt = remaining.lastIndexOf(' ', maxLength);
    }
    if (splitAt < maxLength * 0.5) {
      splitAt = maxLength;
    }
    
    chunks.push(remaining.slice(0, splitAt));
    remaining = remaining.slice(splitAt).trim();
  }
  
  return chunks;
}

#!/usr/bin/env tsx
/**
 * Talons AI — Telegram Webhook Setup
 * 
 * Usage:
 *   npx tsx scripts/setup-telegram.ts
 * 
 * Requires TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_URL in .env.local
 */

import { config } from 'dotenv';
import { resolve } from 'path';

config({ path: resolve(process.cwd(), '.env.local') });

const TELEGRAM_API = 'https://api.telegram.org/bot';

async function main() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const webhookUrl = process.env.TELEGRAM_WEBHOOK_URL || process.env.NEXT_PUBLIC_APP_URL;
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;

  if (!token) {
    console.error('❌ TELEGRAM_BOT_TOKEN not found in .env.local');
    process.exit(1);
  }

  if (!webhookUrl) {
    console.error('❌ TELEGRAM_WEBHOOK_URL not found in .env.local');
    process.exit(1);
  }

  const fullUrl = `${webhookUrl}/api/telegram`;

  console.log('🦅 Talons AI — Telegram Setup\n');
  console.log(`  Bot Token: ${token.slice(0, 8)}...${token.slice(-4)}`);
  console.log(`  Webhook URL: ${fullUrl}`);
  console.log(`  Secret: ${secret ? '***configured***' : '(none)'}\n`);

  // Step 1: Get bot info
  console.log('📡 Fetching bot info...');
  const meRes = await fetch(`${TELEGRAM_API}${token}/getMe`);
  const meData = await meRes.json();

  if (!meData.ok) {
    console.error('❌ Invalid bot token:', meData.description);
    process.exit(1);
  }

  console.log(`  ✅ Bot: @${meData.result.username} (${meData.result.first_name})\n`);

  // Step 2: Set webhook
  console.log('🔗 Setting webhook...');
  const whRes = await fetch(`${TELEGRAM_API}${token}/setWebhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url: fullUrl,
      secret_token: secret || undefined,
      allowed_updates: ['message'],
      drop_pending_updates: true,
    }),
  });
  const whData = await whRes.json();

  if (!whData.ok) {
    console.error('❌ Failed to set webhook:', whData.description);
    process.exit(1);
  }

  console.log('  ✅ Webhook set successfully!\n');

  // Step 3: Verify
  console.log('🔍 Verifying webhook...');
  const infoRes = await fetch(`${TELEGRAM_API}${token}/getWebhookInfo`);
  const infoData = await infoRes.json();

  if (infoData.ok) {
    const info = infoData.result;
    console.log(`  URL: ${info.url}`);
    console.log(`  Has custom cert: ${info.has_custom_certificate}`);
    console.log(`  Pending updates: ${info.pending_update_count}`);
    if (info.last_error_message) {
      console.log(`  ⚠️  Last error: ${info.last_error_message}`);
    }
  }

  console.log('\n🎉 Done! Your Telegram bot is ready.');
  console.log(`   Send a message to @${meData.result.username} to test it.\n`);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});

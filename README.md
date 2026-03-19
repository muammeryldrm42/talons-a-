# 🦅 Talons AI — Personal AI Assistant Platform

**Your personal AI assistant. One deploy, infinite power.**

Built by [Talons Protocol](https://github.com/talons-protocol).

---

## What is Talons AI?

Talons AI is a self-hosted personal AI assistant with a beautiful web dashboard and Telegram integration. Unlike OpenClaw's complex CLI/daemon architecture requiring Node ≥22, Docker, and terminal wizards — Talons AI is a single Next.js 14 app that deploys to Vercel in one click.

### Why Talons AI over OpenClaw?

| Feature | OpenClaw | Talons AI |
|---|---|---|
| **Setup** | CLI wizard, Node ≥22, daemon install | `npm install` → deploy |
| **Deploy** | Self-host with Docker/systemd | One-click Vercel |
| **UI** | Minimal WebChat | Premium dark dashboard |
| **Architecture** | Gateway + daemon + WS control plane | Single Next.js app |
| **Multi-model** | Config file editing | UI model switcher |
| **Telegram** | Requires signal-cli, grammY setup | Built-in webhook, zero config |
| **Tools/Skills** | Workspace file system | API-native skill registry |
| **Onboarding** | Terminal wizard | Open browser, start chatting |

---

## Features

### 🧠 Multi-Model Intelligence
Switch between AI providers on the fly:
- **OpenAI** — GPT-4o, GPT-4o Mini
- **Anthropic** — Claude Sonnet 4, Claude Haiku 3.5
- **Google** — Gemini 2.0 Flash

### 💬 Multi-Channel
- **Web Dashboard** — Premium chat interface with session management
- **Telegram Bot** — Full conversational AI in your pocket

### 🛠 Built-in Skills (Tools)
- **Crypto Prices** — Real-time token data via CoinGecko
- **Calculator** — Math expressions and conversions
- **Date/Time** — Timezone-aware current time
- **Web Search** — Pluggable search API (Serper, Tavily, etc.)

### 🎨 Premium UI
- Dark theme with cyan/gold accent system
- Streaming responses with typing indicators
- Session management (pin, rename, delete)
- Code syntax highlighting in markdown
- Responsive — works on mobile

### ⚡ Developer Experience
- TypeScript end-to-end
- Next.js 14 App Router
- Tailwind CSS + Framer Motion
- Zustand state management
- Vercel AI SDK for streaming
- Zero-config Vercel deploy

---

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/talons-protocol/talons-ai.git
cd talons-ai
npm install
```

### 2. Configure

```bash
cp .env.example .env.local
```

Edit `.env.local` and add at minimum:
```
OPENAI_API_KEY=sk-...
```

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and start chatting.

---

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/talons-protocol/talons-ai)

1. Click the button above
2. Add your environment variables (at minimum `OPENAI_API_KEY`)
3. Deploy — done!

---

## Telegram Bot Setup

1. Create a bot with [@BotFather](https://t.me/BotFather) on Telegram
2. Copy the bot token
3. Add to `.env.local`:
   ```
   TELEGRAM_BOT_TOKEN=your_bot_token_here
   TELEGRAM_WEBHOOK_URL=https://your-app.vercel.app
   TELEGRAM_WEBHOOK_SECRET=any_random_string
   ```
4. Set the webhook:
   ```bash
   curl "https://api.telegram.org/bot<YOUR_TOKEN>/setWebhook?url=https://your-app.vercel.app/api/telegram&secret_token=<YOUR_SECRET>"
   ```
5. Message your bot — it works!

### Telegram Commands
- `/start` — Welcome message
- `/new` — Clear conversation history
- `/model` — Show current AI model
- `/help` — Show available commands

---

## Adding Custom Skills

Skills are tools the AI can use during conversations. Add a new skill in `src/lib/skills/index.ts`:

```typescript
import { z } from 'zod';
import { tool } from 'ai';

export function getMyCustomTool() {
  return tool({
    description: 'Description of what this tool does',
    parameters: z.object({
      input: z.string().describe('What the AI should pass in'),
    }),
    execute: async ({ input }) => {
      // Your logic here
      return { result: 'something' };
    },
  });
}
```

Then register it in `getAllTools()`:
```typescript
export function getAllTools() {
  return {
    // ... existing tools
    my_custom: getMyCustomTool(),
  };
}
```

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `OPENAI_API_KEY` | Yes* | OpenAI API key |
| `ANTHROPIC_API_KEY` | No | Anthropic API key |
| `GOOGLE_AI_API_KEY` | No | Google AI API key |
| `DEFAULT_MODEL` | No | Default model (e.g., `openai/gpt-4o`) |
| `TELEGRAM_BOT_TOKEN` | No | Telegram bot token from BotFather |
| `TELEGRAM_WEBHOOK_URL` | No | Your app's public URL |
| `TELEGRAM_WEBHOOK_SECRET` | No | Webhook verification secret |
| `ALLOWED_TELEGRAM_USERS` | No | Comma-separated Telegram user IDs |
| `COINGECKO_API_KEY` | No | CoinGecko API key (free tier) |
| `SYSTEM_PROMPT` | No | Override default system prompt |

*At least one AI provider key is required.

---

## Project Structure

```
talons-ai/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/route.ts        # Streaming chat API
│   │   │   ├── telegram/route.ts     # Telegram webhook
│   │   │   └── models/route.ts       # Available models
│   │   ├── layout.tsx                # Root layout
│   │   ├── page.tsx                  # Main page
│   │   └── globals.css               # Global styles
│   ├── components/
│   │   └── ChatApp.tsx               # Main chat interface
│   └── lib/
│       ├── ai.ts                     # Multi-model AI provider
│       ├── store.ts                  # Zustand state management
│       ├── telegram.ts               # Telegram integration
│       ├── utils.ts                  # Utility functions
│       └── skills/
│           └── index.ts              # Tool/skill registry
├── .env.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Framer Motion
- **AI SDK**: Vercel AI SDK (multi-provider)
- **State**: Zustand with localStorage persistence
- **Telegram**: Native HTTP API (no grammY dependency needed at runtime)
- **Deploy**: Vercel (recommended), any Node.js host

---

## Roadmap

- [ ] Discord bot integration
- [ ] WhatsApp via Baileys
- [ ] Voice input/output (Web Speech API)
- [ ] File upload & analysis
- [ ] Plugin marketplace (ClawHub-style)
- [ ] RAG with document embeddings
- [ ] Multi-user with auth (NextAuth)
- [ ] Mobile PWA
- [ ] On-chain identity (wallet connect)
- [ ] Token-gated access

---

## Contributing

PRs welcome! Open an issue first for large changes.

## License

MIT — use it, fork it, ship it.

---

**Built with 🦅 by Talons Protocol**

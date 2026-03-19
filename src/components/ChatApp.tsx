'use client';

import { useState, useRef, useEffect, useCallback, type FormEvent, type KeyboardEvent } from 'react';
import { useChat } from 'ai/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Send, Settings, Trash2, Pin, PinOff, MessageSquare, Bot,
  ChevronLeft, Sparkles, Copy, Check, Eye, EyeOff,
  Zap, Globe, Calculator, Coins, Clock, X, Menu, Key, ExternalLink, AlertCircle,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useAppStore, type Session, type ApiKeys } from '@/lib/store';
import { cn, formatRelativeTime, copyToClipboard, generateId } from '@/lib/utils';

// ── Typing Indicator ─────────────────────────
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3">
      {[0, 1, 2].map(i => (
        <motion.div
          key={i}
          className="w-2 h-2 rounded-full bg-talons-cyan"
          animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1, 0.8] }}
          transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </div>
  );
}

// ── Copy Button ──────────────────────────────
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await copyToClipboard(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={handleCopy} className="p-1.5 rounded-md text-talons-text-muted hover:text-talons-text hover:bg-talons-elevated transition-all" title="Copy">
      {copied ? <Check size={14} className="text-talons-green" /> : <Copy size={14} />}
    </button>
  );
}

// ── API Key Input ────────────────────────────
function ApiKeyInput({
  label, provider, icon, placeholder, value, onChange, helpUrl,
}: {
  label: string; provider: string; icon: string; placeholder: string;
  value: string; onChange: (v: string) => void; helpUrl: string;
}) {
  const [show, setShow] = useState(false);
  const hasKey = value.length > 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-talons-text flex items-center gap-2">
          <span className="text-base">{icon}</span> {label}
        </label>
        <a href={helpUrl} target="_blank" rel="noopener noreferrer"
          className="text-xs text-talons-cyan hover:underline flex items-center gap-1">
          Get key <ExternalLink size={10} />
        </a>
      </div>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            'w-full px-3 py-2.5 pr-20 bg-talons-bg border rounded-xl text-sm font-mono text-talons-text placeholder:text-talons-text-muted focus:border-talons-cyan/30 transition-colors',
            hasKey ? 'border-talons-green/30' : 'border-talons-border'
          )}
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {hasKey && <Check size={14} className="text-talons-green" />}
          <button onClick={() => setShow(!show)} className="p-1 rounded text-talons-text-muted hover:text-talons-text">
            {show ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Onboarding Screen ────────────────────────
function OnboardingScreen() {
  const { settings, updateApiKeys, updateSettings } = useAppStore();
  const [keys, setKeys] = useState<ApiKeys>(settings.apiKeys);
  const hasAny = Boolean(keys.openai || keys.anthropic || keys.google);

  const handleSave = () => {
    updateApiKeys(keys);
    updateSettings({ onboardingDone: true });
  };

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-talons-bg p-4 overflow-auto">
      <div className="noise-overlay" />
      <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />
      <div className="absolute inset-0 bg-radial-glow pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-talons-cyan/15 to-talons-purple/15 border border-talons-cyan/20 flex items-center justify-center glow-cyan"
          >
            <Zap size={28} className="text-talons-cyan" />
          </motion.div>
          <h1 className="text-3xl font-display gradient-text mb-2">Talons AI</h1>
          <p className="text-talons-text-dim text-sm">
            Your personal AI assistant. Enter at least one API key to start.
          </p>
        </div>

        {/* Key Inputs */}
        <div className="bg-talons-surface border border-talons-border rounded-2xl p-6 space-y-4">
          <ApiKeyInput
            label="OpenAI" provider="openai" icon="🟢" placeholder="sk-..."
            value={keys.openai} onChange={v => setKeys(k => ({ ...k, openai: v }))}
            helpUrl="https://platform.openai.com/api-keys"
          />
          <ApiKeyInput
            label="Anthropic" provider="anthropic" icon="🟠" placeholder="sk-ant-..."
            value={keys.anthropic} onChange={v => setKeys(k => ({ ...k, anthropic: v }))}
            helpUrl="https://console.anthropic.com/settings/keys"
          />
          <ApiKeyInput
            label="Google AI" provider="google" icon="🔵" placeholder="AIza..."
            value={keys.google} onChange={v => setKeys(k => ({ ...k, google: v }))}
            helpUrl="https://aistudio.google.com/apikey"
          />

          <button
            onClick={handleSave}
            disabled={!hasAny}
            className={cn(
              'w-full py-3 rounded-xl text-sm font-medium transition-all duration-200 mt-2',
              hasAny
                ? 'bg-talons-cyan text-talons-bg hover:bg-talons-cyan-dim glow-cyan cursor-pointer'
                : 'bg-talons-border text-talons-text-muted cursor-not-allowed'
            )}
          >
            {hasAny ? 'Start Chatting' : 'Enter at least one API key'}
          </button>
        </div>

        {/* Security Note */}
        <p className="text-center text-[11px] text-talons-text-muted mt-4 leading-relaxed">
          Keys are stored in your browser only (localStorage).<br />
          They are never saved on our servers.
        </p>
      </motion.div>
    </div>
  );
}

// ── Message Component ────────────────────────
function MessageBubble({ role, content, isStreaming }: { role: string; content: string; isStreaming?: boolean }) {
  const isUser = role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={cn('group flex gap-3 px-4 md:px-6 py-3', isUser ? 'flex-row-reverse' : '')}
    >
      <div className={cn(
        'flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold',
        isUser
          ? 'bg-gradient-to-br from-talons-cyan/20 to-talons-purple/20 border border-talons-cyan/20 text-talons-cyan'
          : 'bg-gradient-to-br from-talons-gold/20 to-talons-cyan/20 border border-talons-gold/20 text-talons-gold'
      )}>
        {isUser ? 'U' : <Sparkles size={14} />}
      </div>
      <div className={cn('flex-1 min-w-0 max-w-[85%]', isUser ? 'flex flex-col items-end' : '')}>
        <div className={cn(
          'rounded-2xl px-4 py-2.5',
          isUser ? 'bg-talons-cyan/10 border border-talons-cyan/15 text-talons-text' : 'text-talons-text'
        )}>
          {isUser ? (
            <p className="text-[0.9375rem] leading-relaxed whitespace-pre-wrap">{content}</p>
          ) : (
            <div className="message-prose">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
              {isStreaming && (
                <motion.span className="inline-block w-2 h-4 bg-talons-cyan ml-0.5 rounded-sm"
                  animate={{ opacity: [1, 0] }} transition={{ duration: 0.8, repeat: Infinity }} />
              )}
            </div>
          )}
        </div>
        {!isUser && content && (
          <div className="flex items-center gap-1 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <CopyButton text={content} />
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ── Empty State ──────────────────────────────
function EmptyState() {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="text-center max-w-lg">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }} className="mb-6">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-talons-cyan/10 to-talons-purple/10 border border-talons-border flex items-center justify-center glow-cyan">
            <Sparkles size={32} className="text-talons-cyan" />
          </div>
        </motion.div>
        <motion.h2 initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="text-2xl font-display gradient-text mb-3">Talons AI</motion.h2>
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="text-talons-text-dim mb-8 text-sm leading-relaxed">
          Your personal AI assistant by Talons Protocol.<br />Multi-model, multi-channel, zero bullshit.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
          {[
            { icon: Coins, label: 'Crypto Prices', color: 'text-talons-gold' },
            { icon: Globe, label: 'Web Search', color: 'text-talons-cyan' },
            { icon: Calculator, label: 'Calculator', color: 'text-talons-purple' },
            { icon: Clock, label: 'Time Zones', color: 'text-talons-green' },
          ].map(({ icon: Icon, label, color }) => (
            <div key={label} className="flex items-center gap-2.5 p-3 rounded-xl bg-talons-surface border border-talons-border text-sm text-talons-text-dim">
              <Icon size={16} className={color} /> {label}
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

// ── Sidebar Session Item ─────────────────────
function SessionItem({ session, isActive, onClick, onDelete, onPin }: {
  session: Session; isActive: boolean; onClick: () => void; onDelete: () => void; onPin: () => void;
}) {
  return (
    <motion.div layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}
      className={cn(
        'group flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200',
        isActive ? 'bg-talons-cyan/8 border border-talons-cyan/15' : 'hover:bg-talons-elevated border border-transparent'
      )} onClick={onClick}>
      <MessageSquare size={14} className={cn('flex-shrink-0', isActive ? 'text-talons-cyan' : 'text-talons-text-muted')} />
      <div className="flex-1 min-w-0">
        <p className={cn('text-sm truncate', isActive ? 'text-talons-text font-medium' : 'text-talons-text-dim')}>{session.title}</p>
        <p className="text-xs text-talons-text-muted truncate mt-0.5">
          {formatRelativeTime(session.updatedAt)}{session.messages.length > 0 && ` · ${session.messages.length} msgs`}
        </p>
      </div>
      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={e => { e.stopPropagation(); onPin(); }} className="p-1 rounded hover:bg-talons-border transition-colors">
          {session.pinned ? <PinOff size={12} className="text-talons-gold" /> : <Pin size={12} className="text-talons-text-muted" />}
        </button>
        <button onClick={e => { e.stopPropagation(); onDelete(); }} className="p-1 rounded hover:bg-talons-red/10 transition-colors">
          <Trash2 size={12} className="text-talons-text-muted hover:text-talons-red" />
        </button>
      </div>
    </motion.div>
  );
}

// ── Settings Panel ───────────────────────────
function SettingsPanel({ onClose }: { onClose: () => void }) {
  const { settings, updateSettings, updateApiKeys } = useAppStore();
  const [keys, setKeys] = useState<ApiKeys>(settings.apiKeys);
  const [tab, setTab] = useState<'keys' | 'general'>('keys');

  const handleSaveKeys = () => {
    updateApiKeys(keys);
    // Auto-select a valid model if current model's provider lost its key
    const provider = settings.defaultModel.split('/')[0] as keyof ApiKeys;
    if (!keys[provider]) {
      if (keys.openai) updateSettings({ defaultModel: 'openai/gpt-4o' });
      else if (keys.anthropic) updateSettings({ defaultModel: 'anthropic/claude-sonnet-4-20250514' });
      else if (keys.google) updateSettings({ defaultModel: 'google/gemini-2.0-flash' });
    }
  };

  const providerModels = [
    ...(keys.openai ? [
      { id: 'openai/gpt-4o', label: 'GPT-4o — Best overall' },
      { id: 'openai/gpt-4o-mini', label: 'GPT-4o Mini — Fast & cheap' },
    ] : []),
    ...(keys.anthropic ? [
      { id: 'anthropic/claude-sonnet-4-20250514', label: 'Claude Sonnet 4 — Balanced' },
      { id: 'anthropic/claude-haiku-3-5-20241022', label: 'Claude Haiku 3.5 — Lightning' },
    ] : []),
    ...(keys.google ? [
      { id: 'google/gemini-2.0-flash', label: 'Gemini 2.0 Flash — Google\'s fastest' },
    ] : []),
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-lg bg-talons-surface border border-talons-border rounded-2xl overflow-hidden" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-talons-border">
          <h2 className="text-lg font-display gradient-text">Settings</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-talons-elevated transition-colors">
            <X size={18} className="text-talons-text-dim" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-talons-border">
          {[
            { id: 'keys' as const, label: 'API Keys', icon: Key },
            { id: 'general' as const, label: 'General', icon: Settings },
          ].map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors',
                tab === id ? 'text-talons-cyan border-b-2 border-talons-cyan' : 'text-talons-text-muted hover:text-talons-text'
              )}>
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
          {tab === 'keys' && (
            <>
              <div className="flex items-start gap-2 p-3 rounded-xl bg-talons-cyan/5 border border-talons-cyan/10">
                <Key size={14} className="text-talons-cyan mt-0.5 flex-shrink-0" />
                <p className="text-xs text-talons-text-dim leading-relaxed">
                  Your API keys are stored in your browser only. They never touch our servers — they go directly from your browser to the AI provider.
                </p>
              </div>

              <ApiKeyInput label="OpenAI" provider="openai" icon="🟢" placeholder="sk-..."
                value={keys.openai} onChange={v => setKeys(k => ({ ...k, openai: v }))} helpUrl="https://platform.openai.com/api-keys" />
              <ApiKeyInput label="Anthropic" provider="anthropic" icon="🟠" placeholder="sk-ant-..."
                value={keys.anthropic} onChange={v => setKeys(k => ({ ...k, anthropic: v }))} helpUrl="https://console.anthropic.com/settings/keys" />
              <ApiKeyInput label="Google AI" provider="google" icon="🔵" placeholder="AIza..."
                value={keys.google} onChange={v => setKeys(k => ({ ...k, google: v }))} helpUrl="https://aistudio.google.com/apikey" />

              <button onClick={handleSaveKeys}
                className="w-full py-2.5 rounded-xl bg-talons-cyan/10 border border-talons-cyan/20 text-talons-cyan text-sm font-medium hover:bg-talons-cyan/15 transition-all">
                Save Keys
              </button>
            </>
          )}

          {tab === 'general' && (
            <>
              {/* Model Selection */}
              <div>
                <label className="block text-sm font-medium text-talons-text mb-2">Default Model</label>
                {providerModels.length > 0 ? (
                  <select value={settings.defaultModel} onChange={e => updateSettings({ defaultModel: e.target.value })}
                    className="w-full px-4 py-2.5 bg-talons-bg border border-talons-border rounded-xl text-sm text-talons-text focus:border-talons-cyan/30">
                    {providerModels.map(m => (
                      <option key={m.id} value={m.id}>{m.label}</option>
                    ))}
                  </select>
                ) : (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-talons-red/5 border border-talons-red/10 text-sm text-talons-text-dim">
                    <AlertCircle size={14} className="text-talons-red" />
                    No API keys configured. Add keys in the API Keys tab first.
                  </div>
                )}
              </div>

              {/* System Prompt */}
              <div>
                <label className="block text-sm font-medium text-talons-text mb-2">Custom System Prompt</label>
                <textarea value={settings.systemPrompt} onChange={e => updateSettings({ systemPrompt: e.target.value })}
                  placeholder="Override the default system prompt (leave empty for default)" rows={3}
                  className="w-full px-4 py-3 bg-talons-bg border border-talons-border rounded-xl text-sm text-talons-text placeholder:text-talons-text-muted focus:border-talons-cyan/30 font-mono" />
              </div>

              {/* Toggles */}
              <div className="space-y-3">
                {[
                  { key: 'sendWithEnter' as const, label: 'Send with Enter', desc: 'Shift+Enter for new lines' },
                  { key: 'streamResponses' as const, label: 'Stream Responses', desc: 'Show responses as they generate' },
                  { key: 'showTokenCount' as const, label: 'Show Token Count', desc: 'Display token usage' },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-sm font-medium text-talons-text">{label}</p>
                      <p className="text-xs text-talons-text-muted">{desc}</p>
                    </div>
                    <button onClick={() => updateSettings({ [key]: !settings[key] })}
                      className={cn('w-10 h-6 rounded-full transition-all duration-200 relative',
                        settings[key] ? 'bg-talons-cyan' : 'bg-talons-border')}>
                      <div className={cn('absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-200',
                        settings[key] ? 'left-5' : 'left-1')} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Main Chat App ────────────────────────────
export function ChatApp() {
  const {
    sessions, activeSessionId, sidebarOpen, settingsOpen, isStreaming, settings,
    createSession, deleteSession, setActiveSession, addMessage,
    setSidebarOpen, setSettingsOpen, setIsStreaming, togglePin, hasAnyApiKey,
  } = useAppStore();

  const activeSession = sessions.find(s => s.id === activeSessionId);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [hydrated, setHydrated] = useState(false);

  // Wait for zustand hydration
  useEffect(() => { setHydrated(true); }, []);

  // AI Chat hook — sends API keys from localStorage with every request
  const {
    messages: chatMessages, input, handleInputChange,
    handleSubmit: aiHandleSubmit, isLoading, setMessages, setInput, stop, error,
  } = useChat({
    api: '/api/chat',
    body: {
      model: settings.defaultModel,
      systemPrompt: settings.systemPrompt || undefined,
      apiKeys: settings.apiKeys,
    },
    onFinish: (message) => {
      if (activeSessionId) {
        addMessage(activeSessionId, {
          id: generateId(), role: 'assistant', content: message.content,
          timestamp: Date.now(), model: settings.defaultModel, source: 'web',
        });
      }
      setIsStreaming(false);
    },
    onError: () => setIsStreaming(false),
  });

  // Scroll to bottom
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [chatMessages]);

  // Load session messages when switching
  useEffect(() => {
    if (activeSession) {
      setMessages(activeSession.messages.map(m => ({ id: m.id, role: m.role as 'user' | 'assistant', content: m.content })));
    } else {
      setMessages([]);
    }
  }, [activeSessionId]);

  const handleSubmit = useCallback((e?: FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;
    let sessionId = activeSessionId;
    if (!sessionId) sessionId = createSession();
    addMessage(sessionId, { id: generateId(), role: 'user', content: input.trim(), timestamp: Date.now(), source: 'web' });
    setIsStreaming(true);
    aiHandleSubmit(e);
  }, [input, isLoading, activeSessionId, createSession, addMessage, setIsStreaming, aiHandleSubmit]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (settings.sendWithEnter && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    handleInputChange(e);
    const t = e.target; t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 200) + 'px';
  };

  const handleNewChat = () => { createSession(); setMessages([]); setInput(''); inputRef.current?.focus(); };

  // Wait for hydration
  if (!hydrated) return <div className="h-screen w-screen bg-talons-bg" />;

  // Show onboarding if no keys
  if (!settings.onboardingDone || !hasAnyApiKey()) {
    return <OnboardingScreen />;
  }

  const pinnedSessions = sessions.filter(s => s.pinned);
  const unpinnedSessions = sessions.filter(s => !s.pinned);

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      {/* ── Sidebar ──────────────────────────── */}
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.aside initial={{ width: 0, opacity: 0 }} animate={{ width: 280, opacity: 1 }} exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="flex-shrink-0 h-full bg-talons-surface border-r border-talons-border flex flex-col overflow-hidden">
            <div className="p-4 border-b border-talons-border">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-talons-cyan to-talons-purple flex items-center justify-center">
                    <Zap size={14} className="text-white" />
                  </div>
                  <span className="font-display text-sm gradient-text">TALONS AI</span>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg hover:bg-talons-elevated transition-colors text-talons-text-muted">
                  <ChevronLeft size={16} />
                </button>
              </div>
              <button onClick={handleNewChat}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-talons-cyan/10 border border-talons-cyan/20 text-talons-cyan text-sm font-medium hover:bg-talons-cyan/15 transition-all glow-cyan">
                <Plus size={16} /> New Chat
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {pinnedSessions.length > 0 && (
                <div className="mb-2">
                  <p className="text-[10px] font-medium text-talons-text-muted uppercase tracking-wider px-3 py-1">Pinned</p>
                  <AnimatePresence>
                    {pinnedSessions.map(s => (
                      <SessionItem key={s.id} session={s} isActive={s.id === activeSessionId}
                        onClick={() => setActiveSession(s.id)} onDelete={() => deleteSession(s.id)} onPin={() => togglePin(s.id)} />
                    ))}
                  </AnimatePresence>
                </div>
              )}
              {unpinnedSessions.length > 0 && (
                <div>
                  {pinnedSessions.length > 0 && <p className="text-[10px] font-medium text-talons-text-muted uppercase tracking-wider px-3 py-1">Recent</p>}
                  <AnimatePresence>
                    {unpinnedSessions.map(s => (
                      <SessionItem key={s.id} session={s} isActive={s.id === activeSessionId}
                        onClick={() => setActiveSession(s.id)} onDelete={() => deleteSession(s.id)} onPin={() => togglePin(s.id)} />
                    ))}
                  </AnimatePresence>
                </div>
              )}
              {sessions.length === 0 && (
                <div className="text-center py-8 text-talons-text-muted text-xs">No conversations yet.<br />Start a new chat!</div>
              )}
            </div>

            <div className="p-3 border-t border-talons-border">
              <button onClick={() => setSettingsOpen(true)}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-talons-elevated transition-colors text-sm text-talons-text-dim">
                <Settings size={14} /> Settings
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Main Area ────────────────────────── */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
        <div className="absolute inset-0 bg-radial-glow pointer-events-none" />

        {/* Top Bar */}
        <header className="relative z-10 flex items-center justify-between px-4 md:px-6 py-3 border-b border-talons-border bg-talons-bg/80 backdrop-blur-md">
          <div className="flex items-center gap-3">
            {!sidebarOpen && (
              <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-talons-elevated transition-colors text-talons-text-muted">
                <Menu size={18} />
              </button>
            )}
            <div className="flex items-center gap-2">
              <Bot size={18} className="text-talons-cyan" />
              <span className="text-sm font-medium text-talons-text">{activeSession?.title || 'Talons AI'}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-talons-surface border border-talons-border text-xs text-talons-text-dim">
              <Sparkles size={12} className="text-talons-cyan" />
              {settings.defaultModel.split('/').pop()}
            </div>
            {isLoading && (
              <button onClick={stop}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-talons-red/10 border border-talons-red/20 text-talons-red text-xs hover:bg-talons-red/15 transition-colors">
                <X size={12} /> Stop
              </button>
            )}
            <button onClick={() => setSettingsOpen(true)} className="p-2 rounded-lg hover:bg-talons-elevated transition-colors text-talons-text-muted">
              <Settings size={16} />
            </button>
          </div>
        </header>

        {/* Messages */}
        <div ref={scrollRef} className="relative z-10 flex-1 overflow-y-auto py-4">
          {chatMessages.length === 0 ? <EmptyState /> : (
            <div className="max-w-3xl mx-auto">
              {chatMessages.map((message, i) => (
                <MessageBubble key={message.id} role={message.role} content={message.content}
                  isStreaming={isLoading && i === chatMessages.length - 1 && message.role === 'assistant'} />
              ))}
              {isLoading && chatMessages[chatMessages.length - 1]?.role === 'user' && (
                <div className="px-4 md:px-6"><TypingIndicator /></div>
              )}
            </div>
          )}

          {/* Error display */}
          {error && (
            <div className="max-w-3xl mx-auto px-4 md:px-6 py-2">
              <div className="flex items-start gap-2 p-3 rounded-xl bg-talons-red/5 border border-talons-red/15 text-sm text-talons-red">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                <div>
                  <p>{error.message}</p>
                  {error.message.includes('API key') && (
                    <button onClick={() => setSettingsOpen(true)} className="mt-1 text-xs underline hover:no-underline">
                      Open Settings to fix
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="relative z-10 border-t border-talons-border bg-talons-bg/80 backdrop-blur-md px-4 md:px-6 py-4">
          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
            <div className="relative flex items-end gap-3 bg-talons-surface border border-talons-border rounded-2xl px-4 py-3 focus-within:border-talons-cyan/30 focus-within:glow-cyan transition-all">
              <textarea ref={inputRef} value={input} onChange={handleTextareaChange} onKeyDown={handleKeyDown}
                placeholder="Message Talons AI..." rows={1} disabled={isLoading}
                className="flex-1 bg-transparent text-talons-text text-sm placeholder:text-talons-text-muted outline-none min-h-[24px] max-h-[200px] leading-relaxed" />
              <button type="submit" disabled={!input.trim() || isLoading}
                className={cn('flex-shrink-0 p-2 rounded-xl transition-all duration-200',
                  input.trim() && !isLoading
                    ? 'bg-talons-cyan text-talons-bg hover:bg-talons-cyan-dim glow-cyan'
                    : 'bg-talons-border text-talons-text-muted cursor-not-allowed')}>
                <Send size={16} />
              </button>
            </div>
            <p className="text-center text-[10px] text-talons-text-muted mt-2">
              Talons AI by Talons Protocol · {settings.sendWithEnter ? 'Enter to send, Shift+Enter for new line' : 'Shift+Enter to send'}
            </p>
          </form>
        </div>
      </main>

      <AnimatePresence>
        {settingsOpen && <SettingsPanel onClose={() => setSettingsOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}

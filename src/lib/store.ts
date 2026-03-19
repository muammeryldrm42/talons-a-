import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ── Types ────────────────────────────────────
export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  model?: string;
  source?: 'web' | 'telegram';
  tokens?: { input: number; output: number };
}

export interface Session {
  id: string;
  title: string;
  messages: Message[];
  model: string;
  createdAt: number;
  updatedAt: number;
  pinned?: boolean;
}

export interface ApiKeys {
  openai: string;
  anthropic: string;
  google: string;
}

export interface AppSettings {
  apiKeys: ApiKeys;
  defaultModel: string;
  systemPrompt: string;
  telegramConnected: boolean;
  theme: 'dark' | 'midnight';
  sendWithEnter: boolean;
  streamResponses: boolean;
  showTokenCount: boolean;
  onboardingDone: boolean;
}

interface AppState {
  // Sessions
  sessions: Session[];
  activeSessionId: string | null;
  
  // Settings
  settings: AppSettings;
  
  // UI
  sidebarOpen: boolean;
  settingsOpen: boolean;
  isStreaming: boolean;
  
  // Actions
  createSession: () => string;
  deleteSession: (id: string) => void;
  setActiveSession: (id: string) => void;
  addMessage: (sessionId: string, message: Message) => void;
  updateLastMessage: (sessionId: string, content: string) => void;
  clearSession: (sessionId: string) => void;
  togglePin: (sessionId: string) => void;
  renameSession: (sessionId: string, title: string) => void;
  
  setSidebarOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setIsStreaming: (streaming: boolean) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  updateApiKeys: (keys: Partial<ApiKeys>) => void;
  
  getActiveSession: () => Session | undefined;
  hasAnyApiKey: () => boolean;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function generateTitle(content: string): string {
  const clean = content.replace(/[#*`\n]/g, ' ').trim();
  return clean.length > 48 ? clean.slice(0, 48) + '…' : clean || 'New Chat';
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      sessions: [],
      activeSessionId: null,
      settings: {
        apiKeys: { openai: '', anthropic: '', google: '' },
        defaultModel: 'openai/gpt-4o',
        systemPrompt: '',
        telegramConnected: false,
        theme: 'dark',
        sendWithEnter: true,
        streamResponses: true,
        showTokenCount: false,
        onboardingDone: false,
      },
      sidebarOpen: true,
      settingsOpen: false,
      isStreaming: false,

      // Session actions
      createSession: () => {
        const id = generateId();
        const session: Session = {
          id,
          title: 'New Chat',
          messages: [],
          model: get().settings.defaultModel,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set(state => ({
          sessions: [session, ...state.sessions],
          activeSessionId: id,
        }));
        return id;
      },

      deleteSession: (id) => {
        set(state => {
          const sessions = state.sessions.filter(s => s.id !== id);
          const activeSessionId = state.activeSessionId === id
            ? sessions[0]?.id || null
            : state.activeSessionId;
          return { sessions, activeSessionId };
        });
      },

      setActiveSession: (id) => set({ activeSessionId: id }),

      addMessage: (sessionId, message) => {
        set(state => ({
          sessions: state.sessions.map(s => {
            if (s.id !== sessionId) return s;
            const messages = [...s.messages, message];
            const title = s.messages.length === 0 && message.role === 'user'
              ? generateTitle(message.content)
              : s.title;
            return { ...s, messages, title, updatedAt: Date.now() };
          }),
        }));
      },

      updateLastMessage: (sessionId, content) => {
        set(state => ({
          sessions: state.sessions.map(s => {
            if (s.id !== sessionId) return s;
            const messages = [...s.messages];
            const last = messages[messages.length - 1];
            if (last && last.role === 'assistant') {
              messages[messages.length - 1] = { ...last, content };
            }
            return { ...s, messages, updatedAt: Date.now() };
          }),
        }));
      },

      clearSession: (sessionId) => {
        set(state => ({
          sessions: state.sessions.map(s =>
            s.id === sessionId
              ? { ...s, messages: [], title: 'New Chat', updatedAt: Date.now() }
              : s
          ),
        }));
      },

      togglePin: (sessionId) => {
        set(state => ({
          sessions: state.sessions.map(s =>
            s.id === sessionId ? { ...s, pinned: !s.pinned } : s
          ),
        }));
      },

      renameSession: (sessionId, title) => {
        set(state => ({
          sessions: state.sessions.map(s =>
            s.id === sessionId ? { ...s, title } : s
          ),
        }));
      },

      // UI actions
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setSettingsOpen: (open) => set({ settingsOpen: open }),
      setIsStreaming: (streaming) => set({ isStreaming: streaming }),
      updateSettings: (partial) => set(state => ({
        settings: { ...state.settings, ...partial },
      })),
      updateApiKeys: (keys) => set(state => ({
        settings: {
          ...state.settings,
          apiKeys: { ...state.settings.apiKeys, ...keys },
        },
      })),

      getActiveSession: () => {
        const { sessions, activeSessionId } = get();
        return sessions.find(s => s.id === activeSessionId);
      },

      hasAnyApiKey: () => {
        const { apiKeys } = get().settings;
        return Boolean(apiKeys.openai || apiKeys.anthropic || apiKeys.google);
      },
    }),
    {
      name: 'talons-ai-store',
      partialize: (state) => ({
        sessions: state.sessions,
        activeSessionId: state.activeSessionId,
        settings: state.settings,
      }),
    }
  )
);

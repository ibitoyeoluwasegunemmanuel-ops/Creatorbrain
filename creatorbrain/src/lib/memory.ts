'use client';

// ─── TYPES ────────────────────────────────────────────────────────────────

export interface UserContext {
  niche:           string;   // e.g. "AI Tools & Technology"
  tone:            string;   // e.g. "Direct, motivational"
  market:          string[]; // e.g. ["Nigeria", "USA"]
  goals:           string;   // e.g. "Faceless income to ₦500k/month"
  targetPlatforms: string[];
  preferredLength: 'short' | 'medium' | 'long';
}

export interface ChatSession {
  id:        string;
  title:     string;
  mode:      string;
  messages:  Message[];
  summary:   string;   // Compressed memory for old messages
  createdAt: number;
  updatedAt: number;
}

export interface Message {
  id:        string;
  role:      'user' | 'assistant';
  content:   string;
  createdAt: number;
}

// ─── DEFAULT CONTEXT ──────────────────────────────────────────────────────

export const DEFAULT_CONTEXT: UserContext = {
  niche:           '',
  tone:            'Direct and motivational',
  market:          [],
  goals:           '',
  targetPlatforms: ['YouTube', 'TikTok'],
  preferredLength: 'medium',
};

// ─── STORAGE HELPERS (localStorage fallback for SSR safety) ──────────────

function storageGet<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function storageSet(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.error('Storage write failed');
  }
}

// ─── USER CONTEXT ─────────────────────────────────────────────────────────

export async function getUserContext(): Promise<UserContext> {
  const saved = storageGet<UserContext>('cb_user_context');
  return saved ?? DEFAULT_CONTEXT;
}

export async function saveUserContext(context: Partial<UserContext>): Promise<void> {
  const existing = await getUserContext();
  storageSet('cb_user_context', { ...existing, ...context });
}

// ─── SESSIONS ─────────────────────────────────────────────────────────────

export async function getSessions(): Promise<ChatSession[]> {
  const sessions = storageGet<ChatSession[]>('cb_sessions');
  return (sessions ?? []).sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getSession(id: string): Promise<ChatSession | undefined> {
  const sessions = await getSessions();
  return sessions.find(s => s.id === id);
}

export async function createSession(mode: string = 'chat'): Promise<ChatSession> {
  const session: ChatSession = {
    id:        crypto.randomUUID(),
    title:     'New conversation',
    mode,
    messages:  [],
    summary:   '',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  const sessions = await getSessions();
  storageSet('cb_sessions', [session, ...sessions]);
  return session;
}

export async function appendMessage(
  sessionId: string,
  message: Omit<Message, 'id' | 'createdAt'>
): Promise<void> {
  const sessions = await getSessions();
  const idx = sessions.findIndex(s => s.id === sessionId);
  if (idx === -1) return;

  const newMessage: Message = {
    ...message,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
  };

  sessions[idx].messages.push(newMessage);
  sessions[idx].updatedAt = Date.now();

  // Auto-title from first user message
  if (message.role === 'user' && sessions[idx].title === 'New conversation') {
    sessions[idx].title = message.content.slice(0, 50);
  }

  storageSet('cb_sessions', sessions);
}

export async function deleteSession(id: string): Promise<void> {
  const sessions = await getSessions();
  storageSet('cb_sessions', sessions.filter(s => s.id !== id));
}

export async function clearAllSessions(): Promise<void> {
  storageSet('cb_sessions', []);
}
